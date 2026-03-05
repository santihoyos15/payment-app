# AWS EC2 Deployment Guide

Deploy your Payment App to a single EC2 instance using Docker Compose.

## Quick Start

### Option 1: One-Click Deploy (Recommended)

```bash
cd /home/dev/wompiTest
./deploy/aws/one-click-deploy.sh
```

This will:
1. Create an EC2 instance with Docker installed
2. Copy your application files
3. Build and start the containers
4. Verify the deployment

### Option 2: Manual Step-by-Step

#### Step 1: Create EC2 Instance
```bash
./deploy/aws/ec2-deploy.sh
```

This creates:
- EC2 instance (t3.medium)
- Security group (ports 22, 80, 443, 3001)
- SSH key pair
- Docker & Docker Compose pre-installed

#### Step 2: Deploy Application
```bash
./deploy/aws/deploy-to-ec2.sh
```

This copies your app and starts the containers.

## Prerequisites

1. **AWS CLI** installed and configured:
```bash
aws configure
# Enter your AWS Access Key ID, Secret Access Key, region (us-east-1), and output format
```

2. **SSH client** (included on Linux/Mac, use PuTTY or Git Bash on Windows)

## What Gets Deployed

- **EC2 Instance**: Amazon Linux 2023, t3.medium (2 vCPU, 4GB RAM)
- **Docker**: Latest version with Docker Compose v2
- **Security Group**: Allows HTTP (80), HTTPS (443), SSH (22), and API (3001)
- **Application**: Fullstack app with backend and frontend containers

## Access Your App

After deployment, your app will be available at:

```
http://<EC2_PUBLIC_IP>
```

The deployment info is saved in `deploy/ec2-deployment-info.txt`

## Managing Your Deployment

### SSH into the server
```bash
ssh -i payment-app-key.pem ec2-user@<PUBLIC_IP>
```

### View container logs
```bash
cd /opt/payment-app
sudo docker-compose logs -f
```

### Restart services
```bash
cd /opt/payment-app
sudo docker-compose restart
```

### Stop the application
```bash
cd /opt/payment-app
sudo docker-compose down
```

### Update the application
```bash
# Make changes locally, then redeploy
./deploy/aws/deploy-to-ec2.sh
```

## Costs

- **EC2 t3.medium**: ~$0.0416/hour (~$30/month if running 24/7)
- **Data Transfer**: ~$0.09/GB out
- **EBS Storage**: ~$0.10/GB/month (default 8GB)

**Estimated monthly cost**: $30-35

## Troubleshooting

### Cannot connect to instance
```bash
# Check instance status
aws ec2 describe-instances --instance-ids <INSTANCE_ID>

# Check security group rules
aws ec2 describe-security-groups --group-ids <SECURITY_GROUP_ID>
```

### Application not loading
```bash
# SSH and check container status
ssh -i payment-app-key.pem ec2-user@<PUBLIC_IP>
sudo docker-compose ps
sudo docker-compose logs
```

### Port already in use
```bash
# SSH and restart containers
ssh -i payment-app-key.pem ec2-user@<PUBLIC_IP>
cd /opt/payment-app
sudo docker-compose down
sudo docker-compose up -d
```

## Cleanup (Delete Everything)

⚠️ **Warning**: This will delete your EC2 instance and all data!

```bash
# Get instance ID from deployment info
INSTANCE_ID=$(grep "Instance ID:" deploy/ec2-deployment-info.txt | awk '{print $3}')
SECURITY_GROUP_ID=$(grep "Security Group:" deploy/ec2-deployment-info.txt | awk '{print $3}')

# Terminate instance
aws ec2 terminate-instances --instance-ids $INSTANCE_ID

# Wait for termination
aws ec2 wait instance-terminated --instance-ids $INSTANCE_ID

# Delete security group
aws ec2 delete-security-group --group-id $SECURITY_GROUP_ID

# Delete key pair
aws ec2 delete-key-pair --key-name payment-app-key
```

## Architecture

```
┌─────────────────────────────────────┐
│           Internet                  │
└─────────────┬───────────────────────┘
              │
┌─────────────▼───────────────────────┐
│      EC2 Instance (t3.medium)       │
│  ┌─────────────────────────────┐   │
│  │    Docker Compose           │   │
│  │  ┌─────────────────────┐   │   │
│  │  │  Frontend (Nginx)   │   │   │
│  │  │  Port: 80           │   │   │
│  │  └─────────────────────┘   │   │
│  │  ┌─────────────────────┐   │   │
│  │  │  Backend (NestJS)   │   │   │
│  │  │  Port: 3001         │   │   │
│  │  │  SQLite Database    │   │   │
│  │  └─────────────────────┘   │   │
│  └─────────────────────────────┘   │
└─────────────────────────────────────┘
```

## Next Steps

1. **Set up a domain**: Use Route 53 or any DNS provider to point a domain to your EC2 IP
2. **Enable HTTPS**: Use Let's Encrypt with Certbot or AWS Certificate Manager + Load Balancer
3. **Database**: Consider migrating SQLite to RDS PostgreSQL for production
4. **Monitoring**: Set up CloudWatch for logs and metrics
5. **Backups**: Configure EBS snapshots or S3 backups for your data

## Support

If you encounter issues:
1. Check the logs: `docker-compose logs`
2. Verify security group rules in AWS Console
3. Ensure Docker is running: `sudo systemctl status docker`
