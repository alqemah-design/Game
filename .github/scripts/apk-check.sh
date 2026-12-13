#!/usr/bin/env bash
# Inspects the built APK: identity, permissions, size. Fails on permissions a kids app must not request.
set -euo pipefail
APK="$1"
BT="$ANDROID_HOME/build-tools/$(ls "$ANDROID_HOME/build-tools" | sort -V | tail -1)"
echo "== badging"; "$BT/aapt2" dump badging "$APK" | grep -E "^(package|sdkVersion|targetSdkVersion|application-label|native-code)" || true
echo "== permissions"; PERMS=$("$BT/aapt2" dump permissions "$APK" | grep -o "name='[^']*'" | sed "s/name='//;s/'//" | sort -u); echo "$PERMS"
echo "== size"; ls -la "$APK"
FORBIDDEN='RECORD_AUDIO|CAMERA|ACCESS_FINE_LOCATION|ACCESS_COARSE_LOCATION|ACCESS_BACKGROUND_LOCATION|READ_CONTACTS|READ_EXTERNAL_STORAGE|WRITE_EXTERNAL_STORAGE|READ_MEDIA_|SYSTEM_ALERT_WINDOW|READ_PHONE_STATE|FOREGROUND_SERVICE|AD_ID'
if echo "$PERMS" | grep -E "$FORBIDDEN"; then echo "::error::Forbidden permission in a kids app (see above)"; exit 1; fi
echo "Permissions OK for a kids app"
