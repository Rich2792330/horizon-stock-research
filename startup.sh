#!/bin/sh
set -eu
cd /workspace
if curl -sf -o /dev/null --max-time 2 http://127.0.0.1:8080/; then
  exit 0
fi
if [ -f .vercel/output/functions/__server.func/index.mjs ]; then
  bash /workspace/scripts/preview-server.sh >>/tmp/app-startup.log 2>&1 &
else
  npm run dev >>/tmp/app-startup.log 2>&1 &
fi
i=0
while [ "$i" -lt 25 ]; do
  if curl -sf -o /dev/null --max-time 2 http://127.0.0.1:8080/; then
    exit 0
  fi
  i=$((i + 1))
  sleep 1
done
exit 0
