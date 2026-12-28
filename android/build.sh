#!/usr/bin/env bash
# Builds the Android app without Gradle. Needs a JDK (17+), the Android
# build-tools and a platform android.jar.
#   BUILD_TOOLS=... PLATFORM=... KEYSTORE=... KEYPASS_FILE=... OUT=... android/build.sh
# Raise VERSION_CODE for every release and always sign with the same key, or
# phones refuse the update.
set -euo pipefail
VERSION_CODE=1
VERSION_NAME=1.0
cd "$(dirname "$0")"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
w() { command -v cygpath >/dev/null && cygpath -m "$1" || echo "$1"; }
W=$(w "$T"); X=; [ -f "$BUILD_TOOLS/aapt2.exe" ] && X=.exe
"$BUILD_TOOLS/aapt2$X" compile --dir res -o "$W/res.zip"
"$BUILD_TOOLS/aapt2$X" link -o "$W/a.apk" -I "$PLATFORM/android.jar" --manifest AndroidManifest.xml -A assets \
  --min-sdk-version 26 --target-sdk-version 35 --version-code $VERSION_CODE --version-name $VERSION_NAME "$W/res.zip"
mkdir "$T/c"
javac -encoding UTF-8 --release 17 -cp "$PLATFORM/android.jar" -d "$W/c" src/com/amarkumar/portfolio/*.java
java -cp "$BUILD_TOOLS/lib/d8.jar" com.android.tools.r8.D8 --release --min-api 26 --lib "$PLATFORM/android.jar" --output "$W" $(find "$T/c" -name '*.class' | while read -r f; do w "$f"; done)
(cd "$T" && jar uf a.apk classes.dex)
"$BUILD_TOOLS/zipalign$X" -f 4 "$W/a.apk" "$W/b.apk"
java -jar "$BUILD_TOOLS/lib/apksigner.jar" sign --ks "$KEYSTORE" --ks-pass "file:$KEYPASS_FILE" --out "$OUT" "$W/b.apk"
rm -f "$OUT.idsig"
java -jar "$BUILD_TOOLS/lib/apksigner.jar" verify --verbose "$OUT" | grep -E "^Verifies|scheme \(v[23]"
