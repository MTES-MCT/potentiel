#!/usr/bin/env bash

set -e

docker compose --profile app up -d --wait
docker compose --profile app run --rm --no-deps create_bucket
