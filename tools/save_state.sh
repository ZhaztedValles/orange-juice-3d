#!/usr/bin/env bash
# Commit state/ and push it with 3 pull/rebase/push tries (FactPop's loop). Used by render.yml's finish and
# held-on-render-failure jobs, whose checkouts do not persist credentials: the push credential (GH_TOKEN, from the
# step's env) is set on the remote here, right before pushing.
# usage: GH_TOKEN=... GITHUB_REPOSITORY=owner/repo bash tools/save_state.sh "<commit message>" [COMMAND ARG...]
#
# With a COMMAND (render-long.yml: the chapters of one video share state/render-long/<id>.json, so rebasing one run's
# commit onto another's conflicts), each try instead starts from a fresh origin/main (fetch + reset --hard; untracked
# files such as final.mp4 stay), runs COMMAND to write state/ on top of it, commits and pushes: the change is re-made,
# never merged, so COMMAND must be correct on any newer state. 5 tries. The whole script is one function, parsed before
# it runs, because the reset may replace this very file.
set -euo pipefail

save_state_main() {
  local msg=$1
  shift
  git config user.name "orange-juice-autopilot"
  git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
  if [ "$#" -gt 0 ]; then
    git remote set-url origin "https://x-access-token:${GH_TOKEN}@github.com/${GITHUB_REPOSITORY}"
    local i
    for i in 1 2 3 4 5; do
      git fetch -q --no-tags origin main
      git reset -q --hard FETCH_HEAD
      "$@"
      git add -A state
      if git diff --cached --quiet; then echo "Nothing to save"; return 0; fi
      git commit -q -m "$msg"
      if git push -q origin HEAD:main; then return 0; fi
      sleep $((i * 5))
    done
    echo "::error::Could not save progress after 5 tries"
    return 1
  fi
  git add -A state
  if git diff --cached --quiet; then echo "Nothing to save"; return 0; fi
  git commit -q -m "$msg"
  git remote set-url origin "https://x-access-token:${GH_TOKEN}@github.com/${GITHUB_REPOSITORY}"
  for i in 1 2 3; do
    if git pull --rebase -q && git push -q; then return 0; fi
    git rebase --abort 2>/dev/null || true
    sleep $((i * 5))
  done
  echo "::error::Could not save progress after 3 tries"
  return 1
}

save_state_main "$@"; exit $?
