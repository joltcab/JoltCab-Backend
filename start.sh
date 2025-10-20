#!/bin/bash

# Exit on any error
set -e

# Set NODE_ENV to development (can be changed to production)
export NODE_ENV=development

# Create data directories
mkdir -p /home/runner/.redis

# Skip local MongoDB - Using MongoDB Atlas instead
echo "Using MongoDB Atlas (configured via MONGODB_URI)"

# Start Redis
if ! pgrep redis-server > /dev/null; then
    echo "Starting Redis..."
    redis-server --daemonize yes --bind 127.0.0.1 --port 6379 --logfile /home/runner/.redis/redis.log
    if [ $? -ne 0 ]; then
        echo "ERROR: Redis failed to start. Check /home/runner/.redis/redis.log"
        cat /home/runner/.redis/redis.log
        exit 1
    fi
    sleep 1
    echo "Redis started successfully"
else
    echo "Redis already running"
fi

# Verify services are accessible
echo "Verifying services..."
if ! pgrep redis-server > /dev/null; then
    echo "ERROR: Redis is not running"
    exit 1
fi

echo "All services ready."

# Build CSS only if not already built (development mode)
if [ ! -f "/home/runner/workspace/public/css/tailwind.min.css" ]; then
    echo "Building Tailwind CSS..."
    npm run build:css
else
    echo "Tailwind CSS already built (skipping)"
fi

echo "Starting JoltCab application on port 5000..."

# Use node directly in production, nodemon for development
if [ "$NODE_ENV" = "production" ] || [ -z "$REPL_SLUG" ]; then
    # Production: use node directly (no file watching)
    node server.js
else
    # Development: use nodemon for hot reload
    npx nodemon server.js
fi
