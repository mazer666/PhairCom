"""Apply the M0 Android SDK and transport settings to Tauri CLI 2.13.0 output."""
from pathlib import Path
import subprocess
import sys

project = Path(__file__).resolve().parent / "src-tauri/gen/android"
gradle = project / "app/build.gradle.kts"
source = gradle.read_text(encoding="utf-8")
replacements = [
    ("compileSdk = 37", "compileSdk = 36"),
    ("targetSdk = 37", "targetSdk = 36"),
    ('manifestPlaceholders["usesCleartextTraffic"] = "true"',
     'manifestPlaceholders["usesCleartextTraffic"] = "false"'),
]
for old, new in replacements:
    if source.count(old) == 1:
        source = source.replace(old, new)
    elif new not in source:
        raise SystemExit(f"Tauri template changed: {old}")
gradle.write_text(source, encoding="utf-8")

wrapper = project / "gradle/wrapper/gradle-wrapper.properties"
properties = wrapper.read_text(encoding="utf-8")
if "gradle-9.9.2-bin.zip" not in properties:
    raise SystemExit("Gradle version changed. Verify its checksum before building.")
pin = "distributionSha256Sum=971fcd7150ca4ba04852c0b2ca0d2d0ab9468e14b03473eab19528809914c76b"
actual = [line for line in properties.splitlines() if line.startswith("distributionSha256Sum=")]
if not actual:
    wrapper.write_text(properties.rstrip() + "\n" + pin + "\n", encoding="utf-8")
elif actual != [pin]:
    raise SystemExit("Unexpected Gradle distribution checksum.")

# Android 11+ package visibility for the installed TTS service only.
manifest = project / "app/src/main/AndroidManifest.xml"
manifest_code = manifest.read_text(encoding="utf-8")
visibility = (
    "    <queries>\n"
    "        <intent><action android:name=\"android.intent.action.TTS_SERVICE\" /></intent>\n"
    "    </queries>\n"
)
if visibility not in manifest_code:
    anchor = "    <!-- AndroidTV support -->"
    if anchor not in manifest_code:
        raise SystemExit("Tauri manifest template changed. Review TTS query staging.")
    manifest.write_text(manifest_code.replace(anchor, visibility + "\n" + anchor, 1), encoding="utf-8")

native = Path(__file__).resolve().parent / "native"
package_path = project / "app/src/main/java/org/phaircom/m0spike"
if not (package_path / "MainActivity.kt").is_file():
    raise SystemExit("Unexpected Android app package; abort native staging.")
for name in ("SpeechPolicy.java", "SpeechPlugin.kt", "PrintPlugin.kt"):
    (package_path / name).write_bytes((native / name).read_bytes())

app_assets = project / "app/src/main/assets"
subprocess.run(
    [sys.executable, str(native / "make-print-fixture.py"), str(native.parent.parent / "index.html"),
     str(app_assets / "phaircom-m0-board-a4.pdf")],
    check=True,
)
