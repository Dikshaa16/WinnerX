#!/bin/bash

echo "========================================"
echo "CLEARING CACHE AND RESTARTING"
echo "========================================"
echo ""

echo "Clearing node cache..."
rm -rf node_modules/.cache
rm -rf build

echo ""
echo "Cache cleared!"
echo ""
echo "Starting server..."
echo ""
echo "IMPORTANT: Open browser in INCOGNITO MODE!"
echo "Press Cmd+Shift+N then go to localhost:3000"
echo ""

npm start
