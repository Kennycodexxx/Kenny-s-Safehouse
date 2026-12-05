#!/usr/bin/env bash
set -euo pipefail
npx tsx scripts/backup.ts restore "$@"
