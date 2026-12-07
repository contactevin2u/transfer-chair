#!/usr/bin/env bash
# Is this copy safe to read, build or deploy from?
# Read-only apart from `git fetch`. Prints OK and exits 0, or says what is wrong and exits 1.
# The same file lives in every AA Alive repo (CLAUDE.md, "Deploy branch").
set -u
cd "$(git rev-parse --show-toplevel)" || exit 2
git fetch origin --prune --quiet || { echo "FAIL: cannot reach origin, so this copy cannot be checked"; exit 2; }
def=$(git ls-remote --symref origin HEAD | sed -n 's#^ref: refs/heads/\(.*\)\tHEAD$#\1#p')
[ -n "$def" ] || { echo "FAIL: cannot read the default branch from GitHub"; exit 2; }
cur=$(git branch --show-current)
bad=0
echo "deploy branch: origin/$def    you are on: ${cur:-a detached commit}"

behind=$(git rev-list --count "HEAD..origin/$def")
if [ "$behind" -gt 0 ]; then
  echo "FAIL: this copy is $behind commit(s) behind origin/$def. Bring it up to date before you read, build or deploy:"
  echo "        git merge origin/$def        (on $def itself: git merge --ff-only origin/$def)"
  bad=1
fi

if git rev-parse -q --verify "refs/heads/$def" >/dev/null; then
  ahead=$(git rev-list --count "origin/$def..$def")
  if [ "$ahead" -gt 0 ]; then
    echo "FAIL: local $def holds $ahead commit(s) that are not on GitHub. Nothing is committed on $def:"
    echo "        git branch <type>/<topic> $def && git push -u origin <type>/<topic>, then open a pull request"
    bad=1
  fi
fi

unpushed=$(git for-each-ref refs/heads --format='%(refname:short)' | while read -r b; do
  n=$(git rev-list --count "$b" --not --remotes=origin)
  [ "$n" -gt 0 ] && echo "        $b ($n commit(s), last $(git log -1 --format=%cs "$b"))"
done)
if [ -n "$unpushed" ]; then
  echo "WARN: work that exists only on this PC. Push it or drop it:"
  echo "$unpushed" | head -15
fi

cutoff=$(( $(date +%s) - 14*24*3600 ))
old=$(git for-each-ref refs/remotes/origin --no-merged "origin/$def" --format='%(committerdate:unix) %(committerdate:short) %(refname:short)' |
  awk -v c="$cutoff" '$1 < c && $3 != "origin/HEAD" {print "        " $3 " (last " $2 ")"}')
if [ -n "$old" ]; then
  echo "WARN: $(echo "$old" | wc -l | tr -d ' ') branch(es) on GitHub are over two weeks old and not in $def. Merge or drop them:"
  echo "$old" | head -10
fi

[ "$bad" -eq 0 ] && echo "OK: this copy has everything on origin/$def."
exit "$bad"
