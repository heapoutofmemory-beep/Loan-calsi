#!/bin/bash

# Build and run both frontend and backend in a single Node server

echo "🏗️  Building React frontend..."
cd frontend
npm run build

if [ $? -ne 0 ]; then
  echo "❌ Frontend build failed"
  exit 1
fi

echo "✅ Frontend built successfully"
echo ""
echo "🚀 Starting server..."
cd ../backend
npm start
