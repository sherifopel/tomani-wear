#!/usr/bin/env bash
# Runs the suite one e2e/tests/NN-folder at a time: bold heading, then a
# PASSED/FAILED line per folder, then a summary of failing folders.
# Reference: Terraform Vault → Playwright QA Toolkit → QA scripts →
# run-folders.sh. Substitution: no blob/JSON output or Slack merge — Tomani
# has no chat health board, so reporters come from playwright.config.ts as-is.
#
# Env: PROJECT (browser project, default chromium)

set +e

PROJECT="${PROJECT:-chromium}"

GREEN='\033[1;92m'
RED='\033[1;91m'
BOLD='\033[1m'
RESET='\033[0m'

echo ""
echo -e "${BOLD}setup${RESET}"
npx playwright test --project=setup
if [ $? -ne 0 ]; then
  echo -e "${RED}setup FAILED ❌${RESET}"
  echo -e "${RED}Setup failed, so no folders were run ❌${RESET}"
  exit 1
fi
echo -e "${GREEN}setup PASSED ✅${RESET}"

folders="$(find e2e/tests -mindepth 1 -maxdepth 1 -type d -exec basename {} \; | sort)"

failed=()
for folder in $folders; do
  echo ""
  echo -e "${BOLD}${folder}${RESET}"
  npx playwright test "e2e/tests/${folder}" --project="$PROJECT" --no-deps
  if [ $? -eq 0 ]; then
    echo -e "${GREEN}${folder} PASSED ✅${RESET}"
  else
    echo -e "${RED}${folder} FAILED ❌${RESET}"
    failed+=("${folder}")
  fi
done

echo ""
echo "=== Summary ==="
if [ ${#failed[@]} -eq 0 ]; then
  echo -e "${GREEN}All folders PASSED ✅${RESET}"
  exit 0
else
  echo -e "${RED}Failing folders: ${failed[*]} ❌${RESET}"
  exit 1
fi
