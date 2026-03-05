#!/bin/bash
set -e

# AWS EC2 Deployment Script for Payment App
# This script deploys the fullstack app to a single EC2 instance

APP_NAME="payment-app"
AWS_REGION="us-east-1"
INSTANCE_TYPE="t3.micro"
KEY_PAIR_NAME="payment-app-key"

echo "🚀 AWS EC2 Deployment Script"
echo "=============================="

# Check AWS CLI
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI not found. Please install it:"
    echo "   https://docs.aws.amazon.com/cli/latest/userguide/install-cliv2.html"
    exit 1
fi

# Check AWS credentials
if ! aws sts get-caller-identity &> /dev/null; then
    echo "❌ AWS credentials not configured. Run: aws configure"
    exit 1
fi

echo "✅ AWS CLI configured"
echo ""

# Get or create key pair
if ! aws ec2 describe-key-pairs --key-names $KEY_PAIR_NAME --region $AWS_REGION &> /dev/null; then
    echo "🔑 Creating key pair: $KEY_PAIR_NAME"
    aws ec2 create-key-pair \
        --key-name $KEY_PAIR_NAME \
        --query 'KeyMaterial' \
        --output text > ${KEY_PAIR_NAME}.pem
    chmod 400 ${KEY_PAIR_NAME}.pem
    echo "✅ Key pair saved to: ${KEY_PAIR_NAME}.pem"
else
    echo "✅ Using existing key pair: $KEY_PAIR_NAME"
fi

# Create Security Group
echo "🔒 Creating security group..."
SECURITY_GROUP_NAME="${APP_NAME}-sg"

# Check if security group exists
SECURITY_GROUP_ID=$(aws ec2 describe-security-groups \
    --group-names $SECURITY_GROUP_NAME \
    --region $AWS_REGION \
    --query 'SecurityGroups[0].GroupId' \
    --output text 2>/dev/null) || true

if [ -z "$SECURITY_GROUP_ID" ]; then
    SECURITY_GROUP_ID=$(aws ec2 create-security-group \
        --group-name $SECURITY_GROUP_NAME \
        --description "Security group for payment app" \
        --region $AWS_REGION \
        --query 'GroupId' \
        --output text)
    
    # Add inbound rules
    aws ec2 authorize-security-group-ingress \
        --group-id $SECURITY_GROUP_ID \
        --protocol tcp --port 22 --cidr 0.0.0.0/0 \
        --region $AWS_REGION
    
    aws ec2 authorize-security-group-ingress \
        --group-id $SECURITY_GROUP_ID \
        --protocol tcp --port 80 --cidr 0.0.0.0/0 \
        --region $AWS_REGION
    
    aws ec2 authorize-security-group-ingress \
        --group-id $SECURITY_GROUP_ID \
        --protocol tcp --port 443 --cidr 0.0.0.0/0 \
        --region $AWS_REGION
    
    aws ec2 authorize-security-group-ingress \
        --group-id $SECURITY_GROUP_ID \
        --protocol tcp --port 3001 --cidr 0.0.0.0/0 \
        --region $AWS_REGION
    
    echo "✅ Security group created: $SECURITY_GROUP_ID"
else
    echo "✅ Using existing security group: $SECURITY_GROUP_ID"
fi

# Get latest Amazon Linux 2023 AMI
echo "🔍 Getting latest Amazon Linux 2023 AMI..."
AMI_ID=$(aws ec2 describe-images \
    --owners amazon \
    --filters "Name=name,Values=al2023-ami-*-x86_64" "Name=virtualization-type,Values=hvm" \
    --query 'sort_by(Images, &CreationDate)[-1].ImageId' \
    --output text \
    --region $AWS_REGION)

echo "✅ Using AMI: $AMI_ID"

# Create user data script
echo "📝 Creating user data script..."
cat > /tmp/user-data.sh << 'USERDATA'
#!/bin/bash
exec > >(tee /var/log/user-data.log) 2>&1
set -x

echo "Starting setup at $(date)"

# Update system
yum update -y

# Install Docker
yum install -y docker
systemctl start docker
systemctl enable docker
usermod -aG docker ec2-user

# Install Docker Compose
mkdir -p /usr/local/lib/docker/cli-plugins/
curl -SL https://github.com/docker/compose/releases/download/v2.24.5/docker-compose-linux-x86_64 -o /usr/local/lib/docker/cli-plugins/docker-compose
chmod +x /usr/local/lib/docker/cli-plugins/docker-compose
ln -sf /usr/local/lib/docker/cli-plugins/docker-compose /usr/local/bin/docker-compose

# Create app directory
mkdir -p /opt/payment-app
cd /opt/payment-app

# Clone or copy application files
echo "Setting up application..."

# Create docker-compose.yml
cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - DB_TYPE=sqlite
      - SQLITE_DB=/app/data/payment.db
      - PORT=3001
      - WOMPI_PUBLIC_KEY=pub_stagtest_g2u0HQd3ZMh05hsSgTS2lUV8t3s4mOt7
      - WOMPI_PRIVATE_KEY=prv_stagtest_5i0ZGIGiFcDQifYsXxvsny7Y37tKqFWg
      - WOMPI_INTEGRITY_KEY=stagtest_integrity_nAIBuqayW70XpUqJS4qf4STYiISd89Fp
      - WOMPI_SANDBOX_URL=https://api-sandbox.co.uat.wompi.dev/v1
    volumes:
      - ./data:/app/data
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3001/products"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "80:80"
    environment:
      - VITE_API_URL=http://localhost:3001
    depends_on:
      - backend
    restart: unless-stopped
EOF

# Create data directory
mkdir -p data

# Create a placeholder for the app
# In production, you would copy the actual app files here
# or clone from git
echo "Application setup complete"
echo "Please copy your application files to /opt/payment-app/"
echo "Then run: docker-compose up -d"

echo "Setup completed at $(date)"
USERDATA

# Launch EC2 Instance
echo "🚀 Launching EC2 instance..."
INSTANCE_ID=$(aws ec2 run-instances \
    --image-id $AMI_ID \
    --count 1 \
    --instance-type $INSTANCE_TYPE \
    --key-name $KEY_PAIR_NAME \
    --security-group-ids $SECURITY_GROUP_ID \
    --user-data file:///tmp/user-data.sh \
    --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=$APP_NAME-server}]" \
    --query 'Instances[0].InstanceId' \
    --output text \
    --region $AWS_REGION)

echo "✅ Instance launched: $INSTANCE_ID"
echo "⏳ Waiting for instance to be running..."

aws ec2 wait instance-running --instance-ids $INSTANCE_ID --region $AWS_REGION

# Get public IP
PUBLIC_IP=$(aws ec2 describe-instances \
    --instance-ids $INSTANCE_ID \
    --query 'Reservations[0].Instances[0].PublicIpAddress' \
    --output text \
    --region $AWS_REGION)

# Save deployment info
cat > deploy/ec2-deployment-info.txt << EOF
EC2 Deployment Information
==========================
Instance ID: $INSTANCE_ID
Public IP: $PUBLIC_IP
Private Key: ${KEY_PAIR_NAME}.pem
Security Group: $SECURITY_GROUP_ID
Region: $AWS_REGION

SSH Access:
  ssh -i ${KEY_PAIR_NAME}.pem ec2-user@$PUBLIC_IP

Application URLs:
  Frontend: http://$PUBLIC_IP
  Backend API: http://$PUBLIC_IP:3001

Next Steps:
1. Wait 2-3 minutes for the instance to fully initialize
2. Copy your application files to the server:
   scp -i ${KEY_PAIR_NAME}.pem -r backend frontend docker-compose.yml ec2-user@$PUBLIC_IP:/opt/payment-app/

3. SSH into the server:
   ssh -i ${KEY_PAIR_NAME}.pem ec2-user@$PUBLIC_IP

4. Start the application:
   cd /opt/payment-app
   docker-compose up -d

5. View logs:
   docker-compose logs -f
EOF

echo ""
echo "✅ EC2 Instance created successfully!"
echo ""
echo "📋 Deployment info saved to: deploy/ec2-deployment-info.txt"
echo ""
echo "🌐 Instance Details:"
echo "   Instance ID: $INSTANCE_ID"
echo "   Public IP: $PUBLIC_IP"
echo "   SSH Key: ${KEY_PAIR_NAME}.pem"
echo ""
echo "⏳ Waiting for instance initialization (this may take 2-3 minutes)..."
echo ""
echo "Next steps:"
echo "1. Copy app files: scp -i ${KEY_PAIR_NAME}.pem -r backend frontend docker-compose.yml ec2-user@$PUBLIC_IP:/opt/payment-app/"
echo "2. SSH into server: ssh -i ${KEY_PAIR_NAME}.pem ec2-user@$PUBLIC_IP"
echo "3. Start app: cd /opt/payment-app && docker-compose up -d"
