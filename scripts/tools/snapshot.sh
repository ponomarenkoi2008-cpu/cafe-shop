#!/usr/bin/env bash
# Снимает ответы API кофейни в каталог $1 (по умолчанию before).
set -euo pipefail

OUT="${1:-before}"
BASE="${BASE_URL:-http://localhost:3000}"
CART="$(dirname "$0")/cart.json"

mkdir -p "$OUT"

save() {
  local name="$1"
  shift
  curl -s -o "$OUT/$name.json" -w '%{http_code}\n' "$@" > "$OUT/$name.status"
}

save root "$BASE/"
save health "$BASE/health"
save version "$BASE/version"
save menu "$BASE/api/menu"
save stats "$BASE/api/stats"
save order-empty -X POST -H 'Content-Type: application/json' -d '{}' "$BASE/api/orders"
save cart-empty -X POST -H 'Content-Type: application/json' -d '{"items":[]}' "$BASE/cart/total"
save cart-total -X POST -H 'Content-Type: application/json' -d "@$CART" "$BASE/cart/total"
save cart-bad-price -X POST -H 'Content-Type: application/json' \
  -d '{"items":[{"price":"1 200,50","quantity":1}]}' "$BASE/cart/total"

echo "Слепок сохранён в $OUT"
