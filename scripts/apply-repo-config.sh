#!/usr/bin/env bash
#
# Push .github/config/ to GitHub. This is the whole "don't click around in
# Settings" story: the JSON files are the source of truth, this script makes the
# repo match them, and `--diff` tells you when someone has clicked anyway.
#
#     bun run gh:config:diff     # what would change
#     bun run gh:config          # make it so
#
# Needs `gh` authenticated as a repo admin, and `jq`.
set -euo pipefail

REPO="${REPO:-$(gh repo view --json nameWithOwner --jq .nameWithOwner)}"
config="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.github/config" && pwd)"

diff_only=0
[[ "${1:-}" == "--diff" ]] && diff_only=1

say() { printf '\n\033[1m%s\033[0m\n' "$*"; }

# --- Repository settings ------------------------------------------------------

say "Repository settings — $REPO"

# _comment is documentation for whoever opens the file next; GitHub has no use
# for it.
desired="$(jq 'del(._comment)' "$config/settings.json")"
actual="$(gh api "repos/$REPO" --jq '.')"

drift=0
while IFS= read -r key; do
	want="$(jq -r --arg k "$key" '.[$k] | tostring' <<<"$desired")"
	have="$(jq -r --arg k "$key" '.[$k] | tostring' <<<"$actual")"
	if [[ "$want" == "$have" ]]; then
		printf '  ok    %-32s %s\n' "$key" "$have"
	else
		printf '  DRIFT %-32s %s -> %s\n' "$key" "$have" "$want"
		drift=1
	fi
done < <(jq -r 'keys[]' <<<"$desired")

if ((drift)) && ((!diff_only)); then
	gh api -X PATCH "repos/$REPO" --input - <<<"$desired" >/dev/null
	echo "  applied."
fi

# --- Branch rulesets ----------------------------------------------------------
#
# Matched by name, because a ruleset's id is assigned by GitHub and would have
# to be committed back into the file to be useful.

say "Branch rulesets — $REPO"

# GitHub stores a ruleset with every optional field filled in, so a naive
# comparison against our file reports drift forever and stops meaning anything.
# `prune` narrows the live copy to the shape we actually declared: a field we
# never mention is GitHub's business, a field we do mention must match.
jq_prune='
def prune($want):
  . as $live
  | if ($live|type) == "object" and ($want|type) == "object" then
      reduce ($want|keys_unsorted[]) as $k ({}; .[$k] = ($live[$k] | prune($want[$k])))
    elif ($live|type) == "array" and ($want|type) == "array" then
      # Element-wise only when the lengths agree. Pruning a longer live array
      # down to the desired length would silently swallow an *added* entry —
      # an extra allowed_merge_method is exactly the drift worth catching.
      if ($live|length) != ($want|length) then $live
      else [ range(0; ($want|length)) as $i | ($live[$i] | prune($want[$i])) ]
      end
    else $live end;
def norm:
  { name, target, enforcement, bypass_actors, conditions, rules }
  | .rules |= sort_by(.type);
'

existing="$(gh api "repos/$REPO/rulesets" --jq '.[] | [.name, (.id|tostring)] | @tsv')"

for file in "$config"/rulesets/*.json; do
	name="$(jq -r .name "$file")"
	id="$(awk -F'\t' -v n="$name" '$1 == n { print $2 }' <<<"$existing")"

	if ((diff_only)); then
		if [[ -z "$id" ]]; then
			printf '  MISSING  %s (would be created)\n' "$name"
			continue
		fi
		want="$(jq -S "$jq_prune norm" "$file")"
		live="$(gh api "repos/$REPO/rulesets/$id" |
			jq -S --argjson want "$want" "$jq_prune norm | prune(\$want)")"
		if [[ "$live" == "$want" ]]; then
			printf '  ok       %s (#%s)\n' "$name" "$id"
		else
			printf '  DRIFT    %s (#%s)\n' "$name" "$id"
			diff <(printf '%s\n' "$live") <(printf '%s\n' "$want") | sed 's/^/           /' || true
		fi
		continue
	fi

	if [[ -n "$id" ]]; then
		gh api -X PUT "repos/$REPO/rulesets/$id" --input "$file" >/dev/null
		printf '  updated  %s (#%s)\n' "$name" "$id"
	else
		new_id="$(gh api -X POST "repos/$REPO/rulesets" --input "$file" --jq .id)"
		printf '  created  %s (#%s)\n' "$name" "$new_id"
	fi
done

echo
if ((diff_only)); then
	echo "Read-only. Re-run without --diff to apply."
else
	echo "Repo now matches .github/config/."
fi
