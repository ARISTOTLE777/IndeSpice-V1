#!/usr/bin/env bash
set -e

echo "Installing dependencies..."
npm install

echo "Rebuilding native modules for Linux..."
npm rebuild better-sqlite3

echo "Seeding database..."
node database/seed.js

echo "Build complete!"
