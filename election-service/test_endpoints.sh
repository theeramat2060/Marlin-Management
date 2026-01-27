#!/bin/bash

echo "=== Election System Backend - Endpoint Tests ==="
echo ""

# Start server
echo "[1/5] Starting server..."
npm start &
SERVER_PID=$!
sleep 4

# Test health
echo "[2/5] Testing health endpoint..."
curl -s http://localhost:3000/health | jq .
echo ""

# Test admin login
echo "[3/5] Testing admin login..."
LOGIN=$(curl -s -X POST http://localhost:3000/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"1234"}')
echo $LOGIN | jq .
TOKEN=$(echo $LOGIN | jq -r '.data.token')
echo "Token: $TOKEN"
echo ""

# Test admin endpoints
echo "[4/5] Testing admin list users..."
curl -s http://localhost:3000/admin/users \
  -H "Authorization: Bearer $TOKEN" | jq '.data | {total, page, pages}'
echo ""

echo "[5/5] Testing public constituencies..."
curl -s http://localhost:3000/public/constituencies | jq '.data | length'
echo ""

echo "=== All tests completed ==="
kill $SERVER_PID 2>/dev/null
