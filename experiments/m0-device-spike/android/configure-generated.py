"""Apply the M0 Android SDK and transport settings to Tauri CLI 2.13.0 output."""
from pathlib import Path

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
