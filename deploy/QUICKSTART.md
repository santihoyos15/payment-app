# 🚀 AWS EC2 Deployment - Quick Reference

## One Command Deploy

```bash
cd /home/dev/wompiTest
./deploy/aws/one-click-deploy.sh
```

That's it! The script will:
- Create EC2 instance with Docker
- Copy your application
- Build & start containers
- Verify deployment

## What You Get

- **EC2 Instance**: t3.medium (2 vCPU, 4GB RAM)
- **OS**: Amazon Linux 2023
- **Ports Open**: 22 (SSH), 80 (HTTP), 443 (HTTPS), 3001 (API)
- **Stack**: Docker + Docker Compose
- **Database**: SQLite (simple, no setup needed)

## Access Your App

After deployment, visit:
```
http://<EC2_PUBLIC_IP>
```

Details saved in: `deploy/ec2-deployment-info.txt`

## Commands

### View logs
```bash
cat deploy/ec2-deployment-info.txt  # Get the IP
ssh -i payment-app-key.pem ec2-user@<IP> 'cd /opt/payment-app && sudo docker-compose logs -f'
```

### SSH to server
```bash
ssh -i payment-app-key.pem ec2-user@<IP>
```

### Restart app
```bash
ssh -i payment-app-key.pem ec2-user@<IP>
cd /opt/payment-app
sudo docker-compose restart
```

### Update app after code changes
```bash
./deploy/aws/deploy-to-ec2.sh
```

## Prerequisites

1. AWS CLI installed: `aws --version`
2. AWS configured: `aws configure`
3. Run from project root: `/home/dev/wompiTest`

## Cost

~$30-35/month (t3.medium running 24/7)

## Troubleshooting

**Can't connect?**
- Wait 2-3 minutes after deployment
- Check security group in AWS Console
- Verify instance is running: `aws ec2 describe-instances`

**App not loading?**
```bash
ssh -i payment-app-key.pem ec2-user@<IP>
sudo docker-compose ps
sudo docker-compose logs
```

## Files Created

```
deploy/
├── aws/
│   ├── ec2-deploy.sh          # Create EC2 instance
│   ├── deploy-to-ec2.sh       # Deploy app files
│   └── one-click-deploy.sh    # Combined deploy
├── EC2-README.md              # Full documentation
└── ec2-deployment-info.txt    # Your deployment details
```

## Manual Steps (if one-click fails)

```bash
# Step 1: Create infrastructure
./deploy/aws/ec2-deploy.sh

# Step 2: Wait 60 seconds, then deploy
./deploy/aws/deploy-to-ec2.sh
```
