set shell := ["sh", "-c"]
set windows-shell := ["powershell.exe", "-c"]

python := if os_family() == "windows" { "python" } else { "python3" }

[doc('Build the desktop application and its installers')]
build:
    bun run tauri build

[doc('Type-check the interface and compile the backend without running it')]
check:
    bun x vue-tsc --noEmit
    cargo check --manifest-path src-tauri/Cargo.toml --workspace --all-targets

[doc('Run the continuous integration pipeline')]
ci:
    cargo +nightly fmt --manifest-path src-tauri/Cargo.toml --all --check
    cargo clippy --manifest-path src-tauri/Cargo.toml --workspace --all-targets -- -D warnings
    cargo test --manifest-path src-tauri/Cargo.toml --workspace
    bun x vue-tsc --noEmit
    bun run test:e2e

[doc('Format the backend')]
fmt:
    cargo +nightly fmt --manifest-path src-tauri/Cargo.toml --all

[doc('Lint the interface, the end to end tests, and the backend with tigerstyle-lsp and clippy, and check the backend format')]
lint:
    tigerstyle-lsp check e2e src src-tauri --format concise
    cargo clippy --manifest-path src-tauri/Cargo.toml --workspace --all-targets
    cargo +nightly fmt --manifest-path src-tauri/Cargo.toml --all --check

[default]
[doc('List every recipe')]
list:
    @just --list

[doc('Serve the project page in docs on port 8000')]
pages-run:
    {{ python }} -m http.server 8000 -d docs

[doc('Run the desktop application in development mode')]
run:
    bun run tauri dev

[doc('Run the end to end tests in a browser')]
test:
    bun run test:e2e

[doc('Run the interface alone in the Vite development server')]
web-run:
    bun run dev
