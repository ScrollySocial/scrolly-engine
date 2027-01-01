#!/bin/bash
# Starts the blank test shop on 12 ports (8861 to look at, 8862-8865 for the tests, 8866-8871 for the big shop, 8872 for 1,200 products). bash test/start.sh <shop folder>
SHOP="$(cygpath -m "$1" 2>/dev/null || echo "$1")"; HERE="$(cd "$(dirname "$0")" && pwd)"; W="$SHOP/wordpress"
cp "$HERE/shop/wp-config.php" "$HERE/shop/router.php" "$W/"; cp "$HERE/shop/harness.php" "$W/wp-content/mu-plugins/"
rm -rf "$W/wp-content/plugins/wholesale-order-page"; cp -r "$HERE/../plugin/wholesale-order-page" "$W/wp-content/plugins/"
mkdir -p "$SHOP/db" "$SHOP/mail"
OPC="$(cygpath -m "$(dirname "$(which php)")/ext/php_opcache.dll" 2>/dev/null)"; [ -f "$OPC" ] && OP="-d zend_extension=$OPC -d opcache.enable_cli=1 -d opcache.max_accelerated_files=20000 -d opcache.revalidate_freq=0"
cd "$W" && for p in 8861 8862 8863 8864 8865 8866 8867 8868 8869 8870 8871 8872; do
  curl -s -o /dev/null --max-time 1 "http://localhost:$p/readme.html" && continue
  nohup php $OP -d memory_limit=512M -S localhost:$p router.php > "$SHOP/server-$p.log" 2>&1 &
done; sleep 2; echo started
