#!/bin/bash

# Start Firebase Emulator with automatic seed data
# Usage: npm run dev:seed

echo "🚀 Starting Firebase Emulator..."

# Start emulator in background
firebase emulators:start &
EMULATOR_PID=$!

echo "⏳ Waiting for emulator to be ready..."

# Wait for emulator to start (check port 4000)
for i in {1..30}; do
  if curl -s http://localhost:4000 > /dev/null 2>&1; then
    echo "✅ Emulator is ready!"
    break
  fi
  sleep 1
done

# Run seed script
echo "🌱 Seeding demo data..."
cd functions && node seed-emulator.cjs
cd ..

echo ""
echo "✅ Ready to use!"
echo "📋 Demo Accounts:"
echo "  Admin:   admin@stairtup.com / admin123"
echo "  Founder: founder@startup.com / founder123"
echo "  User:    john@techco.com / john123"
echo ""
echo "🌐 Frontend: http://localhost:5173"
echo "🔥 Emulator UI: http://localhost:4000"
echo ""

# Keep emulator running (wait for Ctrl+C)
wait $EMULATOR_PID
