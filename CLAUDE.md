# transfer-chair

## Deploy branch: `origin/main` (the same rule in every AA Alive repo, 7 Dec 2026)

Production (Render, Vercel) runs what is on `main` on GitHub and nothing else. A check of every repo on
7 Dec 2026 found work pushed straight onto deploy branches from more than one PC, copies hundreds of
commits behind, months-old branches holding unmerged work, and one site whose live branch was not the
default branch. That is how one PC's deploy wipes out another PC's work. Six rules, on every PC:

1. **`main` on GitHub is the only deploy branch and stays the default branch.** Never point Render or
   Vercel production at another branch.
2. **Production only ever runs a commit that is on `main`.** A deploy is a merged pull request (for a
   service with auto-deploy off, a manual deploy of `main`). Never deploy from a folder
   (`vercel deploy`, `vercel --prod`) and never deploy a feature branch to production.
3. **Never commit on `main` and never push to it.** Start every change from a fresh copy: `git fetch origin && git switch -c <type>/<topic> origin/main` (or your own worktree), push that branch and open a pull request.
4. **Never force-push `main`**, and never force-push a branch someone else has pulled.
5. **A branch carries the latest `origin/main` before it merges** (`git fetch origin && git merge origin/main`,
   then test again). Branches live for days: merge or drop anything older than two weeks, and delete a
   branch once it is merged.
6. **Before you read, build or deploy from any copy, run `bash scripts/check-deploy-branch.sh`.** It must
   print `OK`. Once on each PC: `git config --global pull.ff only`, so an old copy can never merge silently.
