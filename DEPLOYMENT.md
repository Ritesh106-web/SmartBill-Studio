# SmartBill Studio - Deployment Guide

This guide provides step-by-step instructions for deploying SmartBill Studio to AWS.

## Prerequisites

- AWS Account with appropriate permissions
- AWS CLI installed and configured
- Node.js 16+ installed locally
- Git repository set up

## AWS Services Required

1. **DynamoDB** - Database for templates, invoices, and settings
2. **S3** - File storage for logos and assets
3. **Elastic Beanstalk** - Backend API hosting
4. **Amplify** - Frontend hosting and CI/CD

## Step 1: Setup AWS Resources

### 1.1 Create DynamoDB Tables

```bash
# Create templates table
aws dynamodb create-table \
  --table-name smartbill-prod-templates \
  --attribute-definitions AttributeName=id,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1

# Create invoices table
aws dynamodb create-table \
  --table-name smartbill-prod-invoices \
  --attribute-definitions AttributeName=id,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1

# Create shop settings table
aws dynamodb create-table \
  --table-name smartbill-prod-shop-settings \
  --attribute-definitions AttributeName=id,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1
```

### 1.2 Create S3 Bucket

```bash
# Create bucket (replace with unique name)
aws s3 mb s3://smartbill-assets-prod-your-unique-id

# Set CORS policy
aws s3api put-bucket-cors \
  --bucket smartbill-assets-prod-your-unique-id \
  --cors-configuration file://aws-config/s3-cors.json

# Set public read policy for uploaded files
aws s3api put-bucket-policy \
  --bucket smartbill-assets-prod-your-unique-id \
  --policy '{
    "Version": "2012-10-17",
    "Statement": [
      {
        "Sid": "PublicReadGetObject",
        "Effect": "Allow",
        "Principal": "*",
        "Action": "s3:GetObject",
        "Resource": "arn:aws:s3:::smartbill-assets-prod-your-unique-id/*"
      }
    ]
  }'
```

### 1.3 Create IAM User for Application

```bash
# Create IAM user
aws iam create-user --user-name smartbill-app-user

# Create access key
aws iam create-access-key --user-name smartbill-app-user

# Attach policies
aws iam attach-user-policy \
  --user-name smartbill-app-user \
  --policy-arn arn:aws:iam::aws:policy/AmazonDynamoDBFullAccess

aws iam attach-user-policy \
  --user-name smartbill-app-user \
  --policy-arn arn:aws:iam::aws:policy/AmazonS3FullAccess
```

## Step 2: Deploy Backend API

### 2.1 Prepare Backend for Deployment

```bash
# Navigate to server directory
cd server

# Install production dependencies
npm install --production

# Create deployment package
zip -r ../smartbill-api.zip . -x "node_modules/*" ".env" "*.log"
```

### 2.2 Deploy to Elastic Beanstalk

1. **Create Application**
   ```bash
   aws elasticbeanstalk create-application \
     --application-name smartbill-studio \
     --description "SmartBill Studio API"
   ```

2. **Create Environment**
   ```bash
   aws elasticbeanstalk create-environment \
     --application-name smartbill-studio \
     --environment-name smartbill-prod \
     --solution-stack-name "64bit Amazon Linux 2 v5.8.0 running Node.js 18"
   ```

3. **Deploy Application**
   - Upload `smartbill-api.zip` through AWS Console
   - Or use EB CLI:
   ```bash
   eb init smartbill-studio
   eb deploy smartbill-prod
   ```

### 2.3 Configure Environment Variables

Set these environment variables in Elastic Beanstalk:

```
PORT=5000
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key_id
AWS_SECRET_ACCESS_KEY=your_secret_access_key
S3_BUCKET_NAME=smartbill-assets-prod-your-unique-id
DYNAMODB_TABLE_PREFIX=smartbill-prod
NODE_ENV=production
```

## Step 3: Deploy Frontend

### 3.1 Configure Frontend for Production

Create `client/.env.production`:
```
REACT_APP_API_URL=https://your-eb-environment.region.elasticbeanstalk.com/api
```

### 3.2 Deploy to AWS Amplify

1. **Connect Repository**
   - Go to AWS Amplify Console
   - Click "New app" > "Host web app"
   - Connect your GitHub repository
   - Select the main branch

2. **Configure Build Settings**
   Use the provided `aws-config/amplify.yml` or configure manually:
   ```yaml
   version: 1
   frontend:
     phases:
       preBuild:
         commands:
           - cd client
           - npm install
       build:
         commands:
           - npm run build
     artifacts:
       baseDirectory: client/build
       files:
         - '**/*'
     cache:
       paths:
         - client/node_modules/**/*
   ```

3. **Set Environment Variables**
   In Amplify Console, add:
   ```
   REACT_APP_API_URL=https://your-eb-environment.region.elasticbeanstalk.com/api
   ```

4. **Deploy**
   - Save and deploy
   - Amplify will automatically build and deploy your app

## Step 4: Configure Custom Domain (Optional)

### 4.1 Backend Domain
1. In Elastic Beanstalk, go to Configuration > Load balancer
2. Add SSL certificate and configure custom domain

### 4.2 Frontend Domain
1. In Amplify Console, go to Domain management
2. Add your custom domain
3. Configure DNS settings as instructed

## Step 5: Post-Deployment Setup

### 5.1 Test the Application
1. Visit your Amplify app URL
2. Test all features:
   - Shop settings configuration
   - Template creation
   - Invoice generation
   - PDF download
   - File upload

### 5.2 Monitor and Logs
- **Backend logs**: CloudWatch logs from Elastic Beanstalk
- **Frontend logs**: Amplify build logs
- **Database**: DynamoDB metrics
- **Storage**: S3 access logs

## Step 6: Backup and Maintenance

### 6.1 Database Backup
```bash
# Enable point-in-time recovery for DynamoDB tables
aws dynamodb update-continuous-backups \
  --table-name smartbill-prod-templates \
  --point-in-time-recovery-specification PointInTimeRecoveryEnabled=true
```

### 6.2 S3 Versioning
```bash
# Enable versioning for S3 bucket
aws s3api put-bucket-versioning \
  --bucket smartbill-assets-prod-your-unique-id \
  --versioning-configuration Status=Enabled
```

## Troubleshooting

### Common Issues

1. **CORS Errors**
   - Verify S3 CORS configuration
   - Check API Gateway CORS settings

2. **Database Connection Issues**
   - Verify IAM permissions
   - Check DynamoDB table names and region

3. **File Upload Issues**
   - Verify S3 bucket permissions
   - Check file size limits

4. **Build Failures**
   - Check Node.js version compatibility
   - Verify all dependencies are installed

### Monitoring Commands

```bash
# Check EB environment health
aws elasticbeanstalk describe-environment-health \
  --environment-name smartbill-prod \
  --attribute-names All

# Check DynamoDB table status
aws dynamodb describe-table --table-name smartbill-prod-templates

# Check S3 bucket
aws s3 ls s3://smartbill-assets-prod-your-unique-id
```

## Security Considerations

1. **Environment Variables**: Never commit sensitive data to repository
2. **IAM Permissions**: Use least privilege principle
3. **HTTPS**: Always use SSL/TLS in production
4. **Input Validation**: Validate all user inputs
5. **File Upload**: Restrict file types and sizes

## Cost Optimization

1. **DynamoDB**: Use on-demand billing for variable workloads
2. **S3**: Use lifecycle policies for old files
3. **Elastic Beanstalk**: Use appropriate instance types
4. **Amplify**: Monitor build minutes usage

---

For support, create an issue in the repository or contact the development team.