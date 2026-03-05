#!/bin/bash

# One-click EC2 Deployment Script
# Usage: ./deploy/aws/one-click-deploy.sh

set -e

echo "🚀 Payment App - EC2 Deployment"
echo "================================="
echo ""

# Check if we're in the right directory
if [ ! -f "docker-compose.yml" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    echo "   cd /home/dev/wompiTest"
    exit 1
fi

# Step 1: Create EC2 instance
echo "📋 Step 1/3: Creating EC2 instance..."
bash deploy/aws/ec2-deploy.sh

if [ ! -f deploy/ec2-deployment-info.txt ]; then
    echo "❌ EC2 instance creation failed"
    exit 1
fi

# Get IP for later
PUBLIC_IP=$(grep "Public IP:" deploy/ec2-deployment-info.txt | awk '{print $3}')

echo ""
echo "⏳ Waiting 60 seconds for instance to initialize..."
sleep 60

# Step 2: Deploy application
echo ""
echo "📋 Step 2/3: Deploying application files..."
bash deploy/aws/deploy-to-ec2.sh

# Step 3: Health check
echo ""
echo "📋 Step 3/3: Checking application health..."
echo "⏳ Waiting for services to start..."
sleep 30

MAX_RETRIES=10
RETRY=0

while [ $RETRY -lt $MAX_RETRIES ]; do
    if curl -s http://$PUBLIC_IP > /dev/null 2>&1; then
        echo "✅ Frontend is responding"
        break
    fi
    echo "⏳ Waiting for frontend... (attempt $((RETRY+1))/$MAX_RETRIES)"
    sleep 10
    RETRY=$((RETRY+1))
done

RETRY=0
while [ $RETRY -lt $MAX_RETRIES ]; do
    if curl -s http://$PUBLIC_IP:3001/products > /dev/null 2>&1; then
        echo "✅ Backend API is responding"
        break
    fi
    echo "⏳ Waiting for backend... (attempt $((RETRY+1))/$MAX_RETRIES)"
    sleep 10
    RETRY=$((RETRY+1))
done

echo ""
echo "================================="
echo "✅ DEPLOYMENT SUCCESSFUL!"
echo "================================="
echo ""
echo "🌐 Your application is live at:"
echo "   http://$PUBLIC_IP"
echo ""
echo "📋 Deployment details saved in: deploy/ec2-deployment-info.txt"
echo ""
echo "Useful commands:"
echo "  View logs:  cat deploy/ec2-deployment-info.txt"
echo "  SSH access: ssh -i payment-app-key.pem ec2-user@$PUBLIC_IP"
echo ""
