#!/usr/bin/env bash
# Starts a clean test n8n (fresh volume, so no remembered comments), imports and
# publishes the workflow, and waits until the webhooks answer. Extra arguments go
# to docker run, e.g.  bash test/fresh-container.sh -e CLAUDE_API_DRAFTS=true
# Then: node test/mock-apis.mjs (in another terminal) and node test/run-test.mjs
#
# BRAND=sudsy bash test/fresh-container.sh: the Sudsy Day copy, set up the way the live
# server runs it. Both workflows are imported and published; the test settings go in with
# SUDSY_ in front, and the plain (Ambition Department) settings are decoys ("WRONG-...").
# If the Sudsy workflow ever read a plain setting, the test fails and the mock log shows
# a WRONG- value. Extra -e settings need the prefix too (-e SUDSY_CLAUDE_API_DRAFTS=true).
# Then: BRAND=sudsy bash test/run-inbox.sh and BRAND=sudsy node test/run-test.mjs
set -e
cd "$(dirname "$0")/.."
win() { command -v cygpath >/dev/null && cygpath -w "$1" || echo "$1"; }
HOOK=""
ENV_FILE=test/env.test
CONFIG_AT=/data/config
if [ "$BRAND" = sudsy ]; then
  HOOK="sudsy-"
  # The Sudsy workflow looks for settings.json and profile.json in /data/config-sudsy.
  CONFIG_AT=/data/config-sudsy
  node workflow/build.mjs sudsy >/dev/null
  ENV_FILE="$(mktemp)"
  while IFS= read -r line; do
    case "$line" in ''|\#*) continue ;; esac
    key="${line%%=*}"
    case "$key" in
      N8N_*|GENERIC_TIMEZONE|NODE_FUNCTION_ALLOW_BUILTIN) echo "$line" ;;
      *) echo "SUDSY_${line//\/data\/config\//$CONFIG_AT/}"; echo "$key=WRONG-$key" ;;
    esac
  done < test/env.test > "$ENV_FILE"
fi
docker rm -f n8n-comments-test >/dev/null 2>&1 || true
docker volume rm n8n_comments_test >/dev/null 2>&1 || true
MSYS_NO_PATHCONV=1 docker run -d --name n8n-comments-test -p 5688:5678 --env-file "$(win "$ENV_FILE")" "$@" \
  -v n8n_comments_test:/home/node/.n8n \
  -v "$(win "$PWD/test/config"):$CONFIG_AT:ro" -v "$(win "$PWD/workflow"):/data/workflow:ro" \
  n8nio/n8n:2.44.6 >/dev/null
for i in $(seq 1 100); do docker logs n8n-comments-test 2>&1 | grep -q "Editor is now accessible" && break; sleep 3; done
MSYS_NO_PATHCONV=1 docker exec n8n-comments-test n8n import:workflow --input=/data/workflow/scrolly-comments.json >/dev/null 2>&1
MSYS_NO_PATHCONV=1 docker exec n8n-comments-test n8n publish:workflow --id=ScrollyComments1 >/dev/null 2>&1
if [ "$BRAND" = sudsy ]; then
  MSYS_NO_PATHCONV=1 docker exec n8n-comments-test n8n import:workflow --input=/data/workflow/sudsy-comments.json >/dev/null 2>&1
  MSYS_NO_PATHCONV=1 docker exec n8n-comments-test n8n publish:workflow --id=SudsyComments1 >/dev/null 2>&1
fi
docker restart n8n-comments-test >/dev/null
for i in $(seq 1 60); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "localhost:5688/webhook/${HOOK}instagram?hub.mode=subscribe&hub.verify_token=test-verify&hub.challenge=1" || true)
  [ "$code" = 200 ] && echo "test n8n ready on http://localhost:5688 (${BRAND:-scrolly})" && exit 0
  sleep 3
done
echo "test n8n did not come up" && exit 1
