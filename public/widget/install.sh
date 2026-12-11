#!/bin/bash
# Installs the InsightEdge Insights desktop card on a Mac.
# Usage: bash install.sh <private key>
# It downloads the card's code, logo and fonts from insightedge.org.in/widget, saves the key in
# ~/InsightEdge insights/stats.key (readable only by you), builds ~/Applications/InsightEdge Insights.app and opens it.
# Needs the Xcode command line tools (for swiftc). Nothing else is installed or changed.
set -euo pipefail

KEY="${1:-}"
[ -n "$KEY" ] || { echo "Give the private key: bash install.sh <key>"; exit 1; }
command -v swiftc >/dev/null || { echo "swiftc is missing. Run: xcode-select --install, then run this again."; exit 1; }

SRC="https://www.insightedge.org.in/widget"
DIR="$HOME/InsightEdge insights"
APP="$HOME/Applications/InsightEdge Insights.app"
mkdir -p "$DIR/widget-app" "$APP/Contents/MacOS" "$APP/Contents/Resources"

( umask 077; printf '%s\n' "$KEY" > "$DIR/stats.key" )

curl -fsSL "$SRC/Insights.swift" -o "$DIR/widget-app/Insights.swift"
for f in Icon.svg Fraunces-Light.ttf Fraunces-LightItalic.ttf Outfit-Light.ttf Outfit-Regular.ttf; do
  curl -fsSL "$SRC/$f" -o "$APP/Contents/Resources/$f"
done

cat > "$APP/Contents/Info.plist" <<'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>InsightEdge Insights</string>
<key>CFBundleIdentifier</key><string>in.org.insightedge.insights</string>
<key>CFBundleExecutable</key><string>InsightEdgeInsights</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>1.0</string>
<key>LSUIElement</key><true/>
</dict></plist>
EOF

swiftc -O -o "$APP/Contents/MacOS/InsightEdgeInsights" "$DIR/widget-app/Insights.swift"
codesign --force -s - "$APP" >/dev/null 2>&1 || true

# check the key works before opening the card
code=$(curl -s -o /dev/null -w '%{http_code}' -H "x-stats-key: $KEY" https://www.insightedge.org.in/api/stats)
[ "$code" = "200" ] || { echo "The key was not accepted (HTTP $code). Check the key and run again."; exit 1; }

pkill -x InsightEdgeInsights 2>/dev/null || true
open "$APP"
echo "Done. The InsightEdge card is on your desktop."
