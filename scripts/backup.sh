#!/usr/bin/env bash
set -euo pipefail
npx tsx scripts/backup.ts create "$@"
npx tsx scripts/backup.ts verify
