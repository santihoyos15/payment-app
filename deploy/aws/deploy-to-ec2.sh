#!/bin/bash
set -e

# Copy application files to EC2 and start services

if [ ! -f deploy/ec2-deployment-info.txt ]; then
    echo "❌ Deployment info not found. Run ./deploy/aws/ec2-deploy.sh first"
    exit 1
fi

# Parse deployment info
PUBLIC_IP=$(grep "Public IP:" deploy/ec2-deployment-info.txt | awk '{print $3}')
KEY_FILE=$(grep "Private Key:" deploy/ec2-deployment-info.txt | awk '{print $3}')

echo "🚀 Deploying to EC2 instance: $PUBLIC_IP"
echo "================================================"

# Check if we can connect
echo "🔍 Testing SSH connection..."
if ! ssh -i $KEY_FILE -o ConnectTimeout=5 -o StrictHostKeyChecking=accept-new ec2-user@$PUBLIC_IP "echo 'Connected'" 2>/dev/null; then
    echo "⏳ Instance not ready yet. Waiting 30 seconds..."
    sleep 30
fi

# Copy application files
echo "📦 Copying application files..."

# Create a temporary tar file
tar -czf /tmp/payment-app.tar.gz \
    --exclude='**/node_modules' \
    --exclude='**/dist' \
    --exclude='**/.git' \
    --exclude='**/coverage' \
    --exclude='**/*.db' \
    backend/ \
    frontend/ \
    docker-compose.ec2.yml

# Copy tar file to EC2
scp -i $KEY_FILE -o StrictHostKeyChecking=accept-new \
    /tmp/payment-app.tar.gz \
    ec2-user@$PUBLIC_IP:/tmp/

# Extract and setup on EC2
echo "🔧 Setting up application on server..."
ssh -i $KEY_FILE -o StrictHostKeyChecking=accept-new ec2-user@$PUBLIC_IP << 'REMOTE_COMMANDS'
    cd /opt/payment-app
    
    # Extract files
    sudo tar -xzf /tmp/payment-app.tar.gz -C /opt/payment-app/
    
    # Fix permissions
    sudo chown -R ec2-user:ec2-user /opt/payment-app
    
    # Create data directory for SQLite
    mkdir -p /opt/payment-app/data
    
    echo "✅ Files extracted successfully"
REMOTE_COMMANDS

# Build and start Docker containers
echo "🐳 Building and starting Docker containers..."
ssh -i $KEY_FILE -o StrictHostKeyChecking=accept-new ec2-user@$PUBLIC_IP << 'REMOTE_COMMANDS'
    cd /opt/payment-app
    
    # Stop any existing containers
    sudo docker-compose -f docker-compose.ec2.yml down 2>/dev/null || true
    
    # Build and start
    sudo docker-compose -f docker-compose.ec2.yml up --build -d
    
    echo ""
    echo "✅ Containers started!"
    echo ""
    echo "Container status:"
    sudo docker-compose -f docker-compose.ec2.yml ps
REMOTE_COMMANDS

# Cleanup
rm -f /tmp/payment-app.tar.gz

echo ""
echo "✅ Deployment complete!"
echo ""
echo "🌐 Your application is available at:"
echo "   Frontend: http://$PUBLIC_IP"
echo "   Backend API: http://$PUBLIC_IP:3001"
echo ""
echo "📊 View logs:"
echo "   ssh -i $KEY_FILE ec2-user@$PUBLIC_IP 'cd /opt/payment-app && sudo docker-compose logs -f'"
echo ""
echo "🔧 Manage application:"
echo "   ssh -i $KEY_FILE ec2-user@$PUBLIC_IP"
echo "   cd /opt/payment-app"
echo "   sudo docker-compose ps     # View status"
echo "   sudo docker-compose logs   # View logs"
echo "   sudo docker-compose down   # Stop app"
echo "   sudo docker-compose up -d  # Start app"
