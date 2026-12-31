use std::sync::RwLock;

use serde::Deserialize;
use serde_json::Value;
use serde_json::value::RawValue;
use tauri::ipc::{CommandArg, CommandItem, InvokeError};
use tauri::{AppHandle, Runtime, State};

use crate::settings::{Settings, settings_load};

const REQUEST_TIMEOUT_S: u64 = 15;

pub struct ApiState {
    pub http: reqwest::Client,
    pub settings: RwLock<Settings>,
}

impl ApiState {
    pub fn load(app: &AppHandle) -> ApiState {
        let http = reqwest::Client::builder()
            .timeout(std::time::Duration::from_secs(REQUEST_TIMEOUT_S))
            .build()
            .expect("http client build");

        ApiState { http, settings: RwLock::new(settings_load(app)) }
    }

    pub(crate) fn settings_snapshot(&self) -> Settings {
        self.settings.read().expect("settings lock poisoned").clone()
    }
}

impl<'de, R: Runtime> CommandArg<'de, R> for &'de ApiState {
    fn from_command(command: CommandItem<'de, R>) -> Result<Self, InvokeError> {
        assert!(
            command.message.state_ref().try_get::<ApiState>().is_some(),
            "the setup must manage the api state",
        );

        State::from_command(command).map(|state: State<'de, ApiState>| state.inner())
    }
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ChampionFilter {
    champion_id: i32,
    patch: Option<String>,
    queue: Option<i32>,
    games_min: Option<i64>,
    role: Option<String>,
    tier: Option<String>,
}

impl ChampionFilter {
    async fn request(self, state: &ApiState, section: &str) -> Result<Box<RawValue>, String> {
        assert_ne!(self.patch.as_deref(), Some(""), "patch must not be empty");
        assert!(self.queue.is_none_or(|queue| queue >= 0), "queue must not be negative");
        assert_ne!(self.role.as_deref(), Some(""), "role must not be empty");
        assert_ne!(self.tier.as_deref(), Some(""), "tier must not be empty");

        let path = format!("/champions/{}/{section}", self.champion_id);

        let query = [
            ("patch", self.patch),
            ("queue", self.queue.map(|value| value.to_string())),
            ("role", self.role),
            ("tier", self.tier),
            ("games_min", self.games_min.map(|value| value.to_string())),
        ];

        get_raw(state, &path, &query).await
    }
}

async fn request_body(
    state: &ApiState,
    method: &reqwest::Method,
    path: &str,
    query: &[(&str, Option<String>)],
) -> Result<String, String> {
    assert!(path.starts_with('/'), "path must start with a slash");

    let settings = state.settings_snapshot();
    let url = format!("{}{path}", settings.base_url.trim_end_matches('/'));

    let pairs: Vec<(&str, &str)> = query
        .iter()
        .filter_map(|(name, value)| value.as_deref().map(|value| (*name, value)))
        .collect();

    let mut request = state.http.request(method.clone(), url).query(&pairs);

    if !settings.token.is_empty() {
        request = request.bearer_auth(&settings.token);
    }

    let response = request.send().await.map_err(|error| error.to_string())?;
    let status = response.status();
    let body = response.text().await.map_err(|error| error.to_string())?;

    if !status.is_success() {
        return Err(format!("{status}: {body}"));
    }

    Ok(body)
}

async fn request_raw(
    state: &ApiState,
    method: &reqwest::Method,
    path: &str,
    query: &[(&str, Option<String>)],
) -> Result<Box<RawValue>, String> {
    let body = request_body(state, method, path, query).await?;

    RawValue::from_string(body).map_err(|error| error.to_string())
}

async fn get_raw(
    state: &ApiState,
    path: &str,
    query: &[(&str, Option<String>)],
) -> Result<Box<RawValue>, String> {
    request_raw(state, &reqwest::Method::GET, path, query).await
}

pub(crate) async fn get_json(
    state: &ApiState,
    path: &str,
    query: &[(&str, Option<String>)],
) -> Result<Value, String> {
    let body = request_body(state, &reqwest::Method::GET, path, query).await?;

    serde_json::from_str(&body).map_err(|error| error.to_string())
}

#[tauri::command]
pub async fn api_patches(state: &ApiState) -> Result<Box<RawValue>, String> {
    get_raw(state, "/patches", &[]).await
}

#[tauri::command]
pub async fn api_statistics(state: &ApiState) -> Result<Box<RawValue>, String> {
    get_raw(state, "/statistics", &[]).await
}

#[tauri::command]
pub async fn api_queues(state: &ApiState) -> Result<Box<RawValue>, String> {
    get_raw(state, "/queues", &[]).await
}

#[tauri::command]
pub async fn api_champions(
    state: &ApiState,
    patch: Option<String>,
    queue: Option<i32>,
    role: Option<String>,
    tier: Option<String>,
    region: Option<String>,
) -> Result<Box<RawValue>, String> {
    assert_ne!(patch.as_deref(), Some(""), "patch must not be empty");
    assert!(queue.is_none_or(|queue| queue >= 0), "queue must not be negative");
    assert_ne!(role.as_deref(), Some(""), "role must not be empty");
    assert_ne!(tier.as_deref(), Some(""), "tier must not be empty");
    assert_ne!(region.as_deref(), Some(""), "region must not be empty");

    let query = [
        ("patch", patch),
        ("queue", queue.map(|value| value.to_string())),
        ("role", role),
        ("tier", tier),
        ("region", region),
    ];

    get_raw(state, "/champions", &query).await
}

#[tauri::command]
pub async fn api_tier(
    state: &ApiState,
    patch: Option<String>,
    queue: Option<i32>,
    role: Option<String>,
    games_min: Option<i64>,
    tier: Option<String>,
    region: Option<String>,
) -> Result<Box<RawValue>, String> {
    assert_ne!(patch.as_deref(), Some(""), "patch must not be empty");
    assert!(queue.is_none_or(|queue| queue >= 0), "queue must not be negative");
    assert_ne!(role.as_deref(), Some(""), "role must not be empty");
    assert!(games_min.is_none_or(|games| games >= 0), "minimum game count must not be negative");
    assert_ne!(tier.as_deref(), Some(""), "tier must not be empty");
    assert_ne!(region.as_deref(), Some(""), "region must not be empty");

    let query = [
        ("patch", patch),
        ("queue", queue.map(|value| value.to_string())),
        ("role", role),
        ("tier", tier),
        ("region", region),
        ("games_min", games_min.map(|value| value.to_string())),
    ];

    get_raw(state, "/tier", &query).await
}

#[tauri::command]
pub async fn api_build(state: &ApiState, filter: ChampionFilter) -> Result<Box<RawValue>, String> {
    assert!(filter.games_min.is_none(), "a build has no minimum game count");

    filter.request(state, "build").await
}

#[tauri::command]
pub async fn api_matchups(
    state: &ApiState,
    filter: ChampionFilter,
) -> Result<Box<RawValue>, String> {
    assert!(
        filter.games_min.is_none_or(|games| games >= 0),
        "minimum game count must not be negative",
    );

    filter.request(state, "matchups").await
}

#[tauri::command]
pub async fn api_synergies(
    state: &ApiState,
    filter: ChampionFilter,
) -> Result<Box<RawValue>, String> {
    assert!(
        filter.games_min.is_none_or(|games| games >= 0),
        "minimum game count must not be negative",
    );

    filter.request(state, "synergies").await
}

#[tauri::command]
pub async fn api_match(state: &ApiState, match_id: String) -> Result<Box<RawValue>, String> {
    assert!(!match_id.is_empty(), "match id must not be empty");

    let path = format!("/matches/{match_id}");

    get_raw(state, &path, &[]).await
}

#[tauri::command]
pub async fn api_player_champions(
    state: &ApiState,
    puuid: String,
    limit: Option<i64>,
) -> Result<Box<RawValue>, String> {
    assert!(!puuid.is_empty(), "puuid must not be empty");
    assert!(limit.is_none_or(|limit| limit > 0), "limit must be positive");

    let path = format!("/players/{puuid}/champions");
    let query = [("limit", limit.map(|value| value.to_string()))];

    get_raw(state, &path, &query).await
}

#[tauri::command]
pub async fn api_player(
    state: &ApiState,
    name: String,
    tag: String,
    region: &str,
    limit: Option<i64>,
) -> Result<Box<RawValue>, String> {
    assert!(!name.is_empty(), "name must not be empty");
    assert!(!tag.is_empty(), "tag must not be empty");
    assert!(limit.is_none_or(|limit| limit > 0), "limit must be positive");

    let path = format!("/players/by-riot-id/{name}/{tag}");

    let query =
        [("region", Some(region.to_string())), ("limit", limit.map(|value| value.to_string()))];

    get_raw(state, &path, &query).await
}

#[tauri::command]
pub async fn api_player_refresh(
    state: &ApiState,
    name: String,
    tag: String,
    region: &str,
) -> Result<Box<RawValue>, String> {
    assert!(!name.is_empty(), "name must not be empty");
    assert!(!tag.is_empty(), "tag must not be empty");

    let path = format!("/players/by-riot-id/{name}/{tag}/refresh");
    let query = [("region", Some(region.to_string()))];

    request_raw(state, &reqwest::Method::POST, &path, &query).await
}
