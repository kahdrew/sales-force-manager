#!/bin/bash
set -e

cd /Users/andy/sales-force-manager

# Install dependencies (idempotent)
npm install

# Create .env.local if it doesn't exist
if [ ! -f .env.local ]; then
  cat > .env.local << 'EOF'
MONGODB_URI=mongodb+srv://placeholder:placeholder@cluster.mongodb.net/sales-force-manager?retryWrites=true&w=majority
EOF
  echo "Created .env.local with placeholder MONGODB_URI"
fi

echo "Environment setup complete"
