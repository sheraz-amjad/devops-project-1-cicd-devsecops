#!/usr/bin/env bash
set -euo pipefail

DEPLOY_HOST="${DEPLOY_HOST:?Set DEPLOY_HOST}"
DEPLOY_USER="${DEPLOY_USER:-ubuntu}"
IMAGE_TAG="${IMAGE_TAG:-latest}"

echo "==> Deploying TaskFlow ($IMAGE_TAG) to $DEPLOY_HOST"

ssh "$DEPLOY_USER@$DEPLOY_HOST" bash <<REMOTE
set -euo pipefail

cd /opt/taskflow

# Pull latest images
docker compose -f docker-compose.prod.yml pull

# Rolling restart — zero-downtime for stateless services
docker compose -f docker-compose.prod.yml up -d --remove-orphans

# Wait for health
echo "Waiting for backend health..."
for i in {1..30}; do
    if curl -sf http://localhost:5000/api/health > /dev/null; then
        echo "Backend healthy after \${i}s"
        break
    fi
    sleep 1
done

# Clean up old images
docker image prune -f

echo "==> Deploy complete"
REMOTE
