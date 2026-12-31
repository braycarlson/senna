fn main() {
    println!("cargo::rustc-check-cfg=cfg(optimized)");
    println!("cargo::rerun-if-env-changed=OPT_LEVEL");

    let level = std::env::var("OPT_LEVEL").expect("cargo sets OPT_LEVEL for a build script");

    if level != "0" {
        println!("cargo::rustc-cfg=optimized");
    }

    tauri_build::build();
}
