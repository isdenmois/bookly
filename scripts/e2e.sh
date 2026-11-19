#!/usr/bin/env bash
# One-shot e2e: reset Postgres, seed, boot the emulator, start Metro with the
# e2e config, run the Detox suite, then tear everything down (Metro, emulator
# and docker). Override the AVD with E2E_AVD=...
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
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
