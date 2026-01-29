#!/bin/bash

echo "🔄 Resetting Firebase Emulator..."
docker restart stairtup-emulators

echo "⏳ Waiting for emulator to start (15 seconds)..."
sleep 15

echo "🌱 Seeding database..."
cd "$(dirname "$0")/.."
npm run seed

echo ""
echo "✅ Reset complete!"
echo ""
echo "📋 Demo Accounts:"
echo "  Admin:   admin@stairtup.com / admin123"
echo "  Founder: founder@startup.com / founder123"
echo "  User:    john@techco.com / john123"
echo ""
echo "🔴 IMPORTANT: Clear browser localStorage!"
echo "   Run in browser console: localStorage.clear(); location.reload()"
echo ""
