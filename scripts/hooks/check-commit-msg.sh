#!/usr/bin/env bash
# One definition of a legal commit subject, used in two places:
#
#   commit-msg hook:  check-commit-msg.sh <path-to-message-file>
#   CI, on PR title:  check-commit-msg.sh --text "$PR_TITLE"
#
# The CI half matters under squash merge: the PR title becomes the commit on
# main, and nothing local ever checks it.
set -euo pipefail

if [[ "${1:-}" == "--text" ]]; then
  subject="${2:-}"
else
  # First non-comment line: `git commit -v` and templates can lead with '#'.
  subject="$(grep -v '^#' "$1" | head -1)"
fi

TYPES='feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert'
CONVENTIONAL='^('"$TYPES"')(\([a-z0-9_./-]+\))?!?: .+'

# Subjects git writes itself. `git merge` and `git revert` run this hook too,
# and rejecting their default message just teaches people --no-verify.
GIT_MADE='^(Merge (branch|remote-tracking branch|pull request|tag|commit) |Revert "|fixup! |squash! |amend! )'

if [[ "$subject" =~ $CONVENTIONAL || "$subject" =~ $GIT_MADE ]]; then
  exit 0
fi

cat >&2 <<EOF

  Commit message must be conventional:

      $subject

  <type>(<optional scope>)<optional !>: <description>
  types: ${TYPES//|/, }

  e.g.  feat(auth): rotate refresh tokens on reuse
        fix(api)!: return 404 for unknown workspace ids

EOF
exit 1
