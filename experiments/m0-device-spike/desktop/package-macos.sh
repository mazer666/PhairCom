#!/usr/bin/env bash
# Build and verify on Apple Silicon only. No signing credentials, notarization or upload.
set -euo pipefail
here="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "$here"
[[ "$(uname -s)" == Darwin && "$(uname -m)" == arm64 ]] || {
  echo "This experiment needs an Apple Silicon macOS host." >&2; exit 2
}
bash prepare.sh
export CARGO_TARGET_DIR="$here/src-tauri/target"
cargo build --manifest-path src-tauri/Cargo.toml --locked --target aarch64-apple-darwin
# Only a minimal M0 bundle; the actual native executable is built by Cargo/Tauri.
bundle="$CARGO_TARGET_DIR/macos-bundle/PhairCom Desktop M0 Test.app"
mkdir -p "$bundle/Contents/MacOS"
install -m 755 "$CARGO_TARGET_DIR/aarch64-apple-darwin/debug/phaircom-m0-desktop" \
  "$bundle/Contents/MacOS/phaircom-m0-desktop"
install -m 644 "$here/Info.plist" "$bundle/Contents/Info.plist"
printf 'APPL????' > "$bundle/Contents/PkgInfo"
plutil -lint "$bundle/Contents/Info.plist"
test "$(lipo -archs "$bundle/Contents/MacOS/phaircom-m0-desktop")" = arm64
test "$(/usr/libexec/PlistBuddy -c 'Print CFBundleExecutable' "$bundle/Contents/Info.plist")" = phaircom-m0-desktop
# Ad-hoc signing for this local experiment, not Developer ID or notarization.
codesign --force --sign - "$bundle"
codesign --verify --strict --verbose=2 "$bundle"
echo "Verified a locally signed arm64 test bundle. Launch and VoiceOver are separate device tests."
