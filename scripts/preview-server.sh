#!/bin/bash
# Packed app on 8080. argv0 stays "vite" so the live preview will attach.
cd /workspace/.vercel/output
ln -sfn /workspace/.vercel/output/static /workspace/.vercel/output/public
exec -a vite node /workspace/node_modules/srvx/bin/srvx.mjs serve \
  --prod \
  --host 0.0.0.0 \
  --port 8080 \
  --static=/workspace/.vercel/output/static \
  --entry ./functions/__server.func/index.mjs
