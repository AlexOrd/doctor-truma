#!/usr/bin/env bash
# ============================================================
#  One-shot script — clean up the half-broken .git from the
#  earlier failed clone, init a fresh repo, commit, and push
#  to https://github.com/AlexOrd/doctor-truma.
#
#  Run from inside the doctor-truma/ folder on your Mac:
#    bash push-to-github.sh
#
#  Requires: git + an SSH key registered with your GitHub account
#  (https://github.com/settings/keys). Test with:  ssh -T git@github.com
# ============================================================
set -euo pipefail

# Move into the script's own directory just in case.
cd "$(dirname "$0")"

echo "→ Removing broken .git and leftover test files (if any)…"
rm -rf .git test.txt test_copy.txt

echo "→ Initializing a fresh git repository…"
git init -b main

echo "→ Staging all files…"
git add .

echo "→ Creating initial commit…"
git -c user.email="alex.ordynski@sysaid.com" -c user.name="Alex Ordynski" \
    commit -m "Initial commit: doctor-truma full stack (React + Express + MySQL + Docker)"

echo "→ Adding remote and force-pushing…"
git remote add origin git@github.com:AlexOrd/doctor-truma.git
git push -u origin main --force

echo ""
echo "✓ Pushed to https://github.com/AlexOrd/doctor-truma"
