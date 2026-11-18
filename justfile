set dotenv-load
APK_PATH := "./android/app/build/outputs/apk/release/app-arm64-v8a-release.apk"
# Detox requires ANDROID_SDK_ROOT specifically; derive it from ANDROID_HOME when unset
export ANDROID_SDK_ROOT := env_var_or_default('ANDROID_SDK_ROOT', env_var_or_default('ANDROID_HOME', ''))

build-apk:
    rm -f {{APK_PATH}}
    cd android; ./gradlew assembleRelease \
        -Pandroid.injected.signing.store.file="$KEY_STORE_FILE" \
        -Pandroid.injected.signing.store.password="$KEY_PASSWORD" \
        -Pandroid.injected.signing.key.alias="$KEY_ALIAS" \
        -Pandroid.injected.signing.key.password="$KEY_PASSWORD"
    @just print-apk-size

print-apk-size:
    @echo "Apk size: $(stat -c%s {{APK_PATH}} | numfmt --to=iec)"

upload-apk:
  curl -i -X POST -H "Content-Type: multipart/form-data" -F "file=@{{APK_PATH}}" $SERVER_URL

android-deploy: build-apk upload-apk

# E2E (Detox) ------------------------------------------------------------

# Start the Go sync server + Postgres (docker compose, port 8080)
e2e-server:
    cd server && docker compose up -d --build

# Seed user "e2e" from e2e/stubs/db.json via POST /api/import (waits for the server).
# Safe to re-run, but NOT a reset: records created by test runs survive.
e2e-seed:
    bun run e2e/scripts/seed.ts

# Metro with e2e config resolution (src/services/config.e2e.ts) -- required
# for debug e2e builds; keep it running in another terminal.
# NOTE: RN_SRC_EXT must be "e2e.ts" (a real extension), not "e2e".
e2e-start:
    RN_SRC_EXT=e2e.ts bun run start --reset-cache

# Build the debug + androidTest APKs used by Detox
e2e-build:
    bunx detox build -c android.emu.debug

# Run the Detox suite on the Pixel_9_API_34 emulator (fantlab/livelib stub
# server starts automatically; the stub kills itself on exit)
e2e-test:
    bunx detox test -c android.emu.debug

# Full pristine pass: fresh Postgres volume + reseed (escape hatch -- the
# suite accumulates server state by design and expects the seeded baseline)
e2e-reset:
    cd server && docker compose down -v
    @just e2e-server
    @just e2e-seed

# One-shot e2e: reset Postgres, seed, boot the emulator, start Metro with the
# e2e config, run the Detox suite, then tear everything down (Metro, emulator
# and docker). Override the AVD with E2E_AVD=...
e2e:
    #!/usr/bin/env bash
    set -euo pipefail

    ROOT="{{justfile_directory()}}"
    cd "$ROOT"

    : "${ANDROID_SDK_ROOT:=${ANDROID_HOME:-}}"
    if [ -z "$ANDROID_SDK_ROOT" ]; then
      echo "ANDROID_SDK_ROOT (or ANDROID_HOME) must be set" >&2
      exit 1
    fi

    ADB="$ANDROID_SDK_ROOT/platform-tools/adb"
    EMULATOR="$ANDROID_SDK_ROOT/emulator/emulator"
    AVD="${E2E_AVD:-Pixel_9_API_34}"
    METRO_PORT=8081
    METRO_LOG=/tmp/metro-e2e.log

    serial=""
    metro_pid=""

    cleanup() {
      local code=$?
      echo "==> Tearing down"
      if [ -n "$metro_pid" ]; then
        kill "$metro_pid" 2>/dev/null || true
      fi
      pkill -f 'react-native start' 2>/dev/null || true
      if [ -n "$serial" ]; then
        "$ADB" -s "$serial" emu kill >/dev/null 2>&1 || true
      fi
      (cd server && docker compose down) >/dev/null 2>&1 || true
      exit "$code"
    }
    trap cleanup EXIT

    echo "==> [1/4] Reset Postgres and start the sync server"
    (cd server && docker compose down -v && docker compose up -d --build)

    echo "==> [2/4] Seed the e2e user"
    bun run e2e/scripts/seed.ts

    echo "==> [3/4] Emulator ($AVD)"
    serial="$("$ADB" devices | awk 'NR>1 && $2=="device" { print $1; exit }')"
    if [ -n "$serial" ]; then
      echo "    reusing $serial"
    else
      nohup "$EMULATOR" -avd "$AVD" -no-audio -no-boot-anim -no-snapshot >/tmp/emulator.log 2>&1 &
      "$ADB" wait-for-device
      serial="$("$ADB" devices | awk 'NR>1 && $2=="device" { print $1; exit }')"
      printf '    waiting for boot'
      until [ "$("$ADB" -s "$serial" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ]; do
        printf '.'
        sleep 2
      done
      echo " ready"
    fi

    echo "==> [4/4] Metro (RN_SRC_EXT=e2e.ts) and Detox suite"
    pkill -f 'react-native start' 2>/dev/null || true
    RN_SRC_EXT=e2e.ts nohup bun run start --reset-cache >"$METRO_LOG" 2>&1 &
    metro_pid=$!
    printf '    waiting for Metro'
    until curl -sf "http://localhost:$METRO_PORT/status" >/dev/null 2>&1; do
      printf '.'
      sleep 2
    done
    echo " ready (log: $METRO_LOG)"

    bunx detox test -c android.emu.debug
