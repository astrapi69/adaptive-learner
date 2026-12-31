#!/usr/bin/env bash
# Start the development servers: the backend first, then the frontend (#4352).
#
# "Backend ready" is printed only when the backend started here answers.
# Any other server on the port stops the start with an error, and so does a
# backend that ends or does not answer in time. The backend ends with this
# script, so a frontend that cannot start leaves nothing running.
#
# Called by `make dev`, which passes:
#   BACKEND_PORT, FRONTEND_PORT  the ports of the two servers
#   DEV_SECRET_FILE              file with the dev-only key, from the repo root
# Optional:
#   DEV_BACKEND_TIMEOUT          seconds to wait for the backend (default 60)
set -uo pipefail

: "${BACKEND_PORT:?}" "${FRONTEND_PORT:?}" "${DEV_SECRET_FILE:?}"
TIMEOUT="${DEV_BACKEND_TIMEOUT:-60}"
HEALTH_URL="http://127.0.0.1:${BACKEND_PORT}/api/health"
CURL_REFUSED=7
backend_pid=""

fail() {
  echo "ERROR: $*" >&2
  exit 1
}

stop_backend() {
  [ -n "$backend_pid" ] || return 0
  kill "$backend_pid" 2>/dev/null
  wait "$backend_pid" 2>/dev/null
}

port_is_free() {
  curl -s -o /dev/null --max-time 2 "$HEALTH_URL"
  [ $? -eq "$CURL_REFUSED" ]
}

# `make restart` stops the old server just before, so give it a moment.
require_free_port() {
  for _ in 1 2 3 4 5; do
    port_is_free && return 0
    sleep 1
  done
  fail "port ${BACKEND_PORT} is already in use, so the backend cannot start." \
    "Stop the other server ('make dev-down' stops a development server)" \
    "or choose another port with BACKEND_PORT=<port>."
}

start_backend() {
  (
    cd backend || exit 1
    poetry env use python3.12 -q 2>/dev/null
    # shellcheck disable=SC1090
    . "../${DEV_SECRET_FILE}" || exit 1
    export ADAPTIVE_LEARNER_PORT="$BACKEND_PORT"
    exec poetry run uvicorn app.main:app --reload --port "$BACKEND_PORT"
  ) &
  backend_pid=$!
}

wait_for_backend() {
  local deadline=$((SECONDS + TIMEOUT))
  echo "Waiting for backend on :${BACKEND_PORT}..."
  while [ "$SECONDS" -lt "$deadline" ]; do
    kill -0 "$backend_pid" 2>/dev/null ||
      fail "the backend ended before it was ready, see its output above."
    curl -sf -o /dev/null --max-time 2 "$HEALTH_URL" && return 0
    sleep 1
  done
  fail "the backend did not answer within ${TIMEOUT} seconds, see its output above."
}

command -v curl >/dev/null || fail "curl is needed to see when the backend is ready."
trap stop_backend EXIT
require_free_port
start_backend
wait_for_backend
echo "Backend ready. Starting frontend on :${FRONTEND_PORT}..."
cd frontend || exit 1
ADAPTIVE_LEARNER_PORT="$BACKEND_PORT" \
  ADAPTIVE_LEARNER_FRONTEND_PORT="$FRONTEND_PORT" \
  bun run dev
