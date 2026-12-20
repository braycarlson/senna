fn main() {
    println!("cargo::rustc-check-cfg=cfg(optimized)");
    println!("cargo::rerun-if-env-changed=OPT_LEVEL");

    if std::env::var("OPT_LEVEL").unwrap_or_default() != "0" {
        println!("cargo::rustc-cfg=optimized");
    }

    tauri_build::build();
}
