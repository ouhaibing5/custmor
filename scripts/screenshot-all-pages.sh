#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:5173}"

TS="$(date +%Y%m%d-%H%M%S)"
OUT_DIR="${OUT_DIR:-./screenshots/$TS}"

SESSION="${SESSION:-crm-shots-$TS-$$}"

mkdir -p "$OUT_DIR"

sanitize_filename() {
  local s="$1"
  s="${s#"$BASE_URL"}"
  s="${s#/}"
  s="${s:-home}"
  s="${s//\//_}"
  s="${s//\?/_q_}"
  s="${s//&/_and_}"
  s="${s//=/_eq_}"
  s="${s//:/_}"
  s="${s//./_}"
  echo "$s"
}

run() {
  # use npx so no global install required
  npx -y agent-browser --session "$SESSION" "$@"
}

run set viewport 1440 900 2 >/dev/null

urls=(
  "$BASE_URL/"
  "$BASE_URL/leads"
  "$BASE_URL/leads/new"
  "$BASE_URL/leads/1"
  "$BASE_URL/leads/1/follow"
  "$BASE_URL/leads/1/contacts/new"
  "$BASE_URL/leads/1/contract/new"
  "$BASE_URL/customers"
  "$BASE_URL/customers/1"
  "$BASE_URL/customers/1/edit"
  "$BASE_URL/customers/1/follow"
  "$BASE_URL/customers/1/contacts/new"
  "$BASE_URL/customers/1/addresses/new"
  "$BASE_URL/contracts"
  "$BASE_URL/contracts/new"
  "$BASE_URL/contracts/1"
  "$BASE_URL/fieldwork"
  "$BASE_URL/fieldwork/new"
  "$BASE_URL/fieldwork/fw1"
  "$BASE_URL/follows"
  "$BASE_URL/follows?tab=customer"
  "$BASE_URL/follows?tab=lead"
  "$BASE_URL/me"
  "$BASE_URL/me/dashboard"
)

failures=0
for url in "${urls[@]}"; do
  name="$(sanitize_filename "$url")"
  path="$OUT_DIR/$name.png"
  echo "Capturing: $url -> $path"
  if run open "$url" >/dev/null 2>&1 \
    && run wait --load networkidle >/dev/null 2>&1 \
    && run wait --fn "document.readyState === 'complete'" >/dev/null 2>&1 \
    && run screenshot --full "$path" >/dev/null 2>&1; then
    :
  else
    echo "FAILED: $url" >&2
    failures=$((failures + 1))
  fi
done

run close >/dev/null 2>&1 || true

echo
echo "Done. Screenshots saved to: $OUT_DIR"
if [[ "$failures" -gt 0 ]]; then
  echo "WARNING: $failures page(s) failed to capture." >&2
  exit 2
fi

