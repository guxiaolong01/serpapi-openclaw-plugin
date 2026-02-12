#!/bin/bash
# 🔍 SerpApi Search Plugin Installation Verification Script

set -e

echo "=========================================="
echo "🔍 SerpApi Search Plugin Installation Verification"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print status
print_status() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✅ $2${NC}"
    else
        echo -e "${RED}❌ $2${NC}"
    fi
}

echo "1. Checking OpenClaw service status..."
if openclaw gateway status > /dev/null 2>&1; then
    print_status 0 "OpenClaw service is running"
else
    print_status 1 "OpenClaw service is not running"
    echo "   Start with: openclaw gateway start"
    exit 1
fi

echo ""
echo "2. Checking plugin in plugin list..."
if openclaw plugins list 2>&1 | grep -q "serpapi"; then
    print_status 0 "Plugin found in plugin list"
    openclaw plugins list 2>&1 | grep "serpapi"
else
    print_status 1 "Plugin NOT found in plugin list"
    echo "   Check configuration:"
    echo "   - plugins.load.paths points to correct directory"
    echo "   - plugins.entries.serpapi-search.enabled is true"
fi

echo ""
echo "3. Checking plugin registration logs..."
if tail -20 /tmp/openclaw/openclaw-*.log 2>/dev/null | grep -q "SerpApi"; then
    print_status 0 "Plugin registration found in logs"
    echo "   Recent log entries:"
    tail -20 /tmp/openclaw/openclaw-*.log 2>/dev/null | grep -i "serpapi" | tail -3
else
    print_status 1 "No plugin registration in logs"
    echo "   Plugin may not be loading correctly"
fi

echo ""
echo "4. Checking build files..."
if [ -f "dist/index.js" ]; then
    print_status 0 "Build files exist"
    echo "   dist/index.js: $(stat -c%s dist/index.js) bytes"
else
    print_status 1 "Build files missing"
    echo "   Run: npm run build"
fi

echo ""
echo "5. Checking configuration file..."
if [ -f "openclaw.plugin.json" ]; then
    print_status 0 "Plugin configuration exists"
    if python3 -m json.tool openclaw.plugin.json > /dev/null 2>&1; then
        print_status 0 "Plugin configuration is valid JSON"
    else
        print_status 1 "Plugin configuration has JSON errors"
    fi
else
    print_status 1 "Plugin configuration missing"
fi

echo ""
echo "6. Checking package.json..."
if [ -f "package.json" ]; then
    print_status 0 "package.json exists"
    NAME=$(jq -r '.name' package.json 2>/dev/null || echo "unknown")
    VERSION=$(jq -r '.version' package.json 2>/dev/null || echo "unknown")
    echo "   Name: $NAME, Version: $VERSION"
else
    print_status 1 "package.json missing"
fi

echo ""
echo "=========================================="
echo "📋 Summary"
echo "=========================================="

echo ""
echo "If all checks pass but plugin is not working:"
echo "1. Restart OpenClaw: openclaw gateway restart"
echo "2. Check logs: tail -f /tmp/openclaw/openclaw-*.log"
echo "3. Verify configuration in ~/.openclaw/openclaw.json"
echo ""
echo "Common issues:"
echo "1. Missing plugins.load.paths configuration"
echo "2. Tools not allowed in agents.defaults.tools.allow"
echo "3. Invalid SerpApi API key"
echo ""
echo "For more help, see README.md troubleshooting section"
echo "=========================================="