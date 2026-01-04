#!/bin/bash

echo "=== Testing Registration ==="
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","username":"testuser123","password":"password123"}' \
  -c cookies.txt -v

sleep 1

echo -e "\n=== Testing Login ==="
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}' \
  -b cookies.txt -v

sleep 1

echo -e "\n=== Testing Attractions (with cookies) ==="
curl -X GET "http://localhost:3000/api/attractions?page=1" \
  -b cookies.txt -v
