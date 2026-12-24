#!/bin/sh
# Build the image and start the game. Fail if the healthcheck does not pass.
set -eu
cd "$(dirname "$0")/.."
exec docker compose up -d --build --wait
