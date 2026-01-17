# KalaKruti Anand - Deployment Guide

## Prerequisites

- Node.js 18+ (if using build tools)
- Git
- Domain name
- Web hosting or cloud platform account
- SSL certificate (Let's Encrypt recommended)

## Environment Setup

1. **Clone the repository**

```bash
git clone https://github.com/margish2/KalaKrutiAnand.git
cd KalaKrutiAnand
```

2. **Configure environment variables**

```bash
cp .env.example .env
# Edit .env with your actual credentials
```

3. **Install dependencies** (if using build process)

```bash
npm install
```

## Static Site Deployment

For current static version (HTML/CSS/JS):

### Option 1: GitHub Pages

1. Go to repository Settings > Pages
2. Select branch `main` and root folder
3. Site will be available at `https://margish2.github.io/KalaKrutiAnand`

### Option 2: Netlify

1. Connect repository to Netlify
2. Build settings:
   - Build command: (leave empty for static)
   - Publish directory: `/`
3. Configure environment variables in Netlify dashboard
4. Deploy

### Option 3: Vercel

1. Import project from GitHub
2. Framework preset: Other
3. Root directory: `./`
4. Deploy

### Option 4: Traditional Web Hosting (cPanel)

1. **Upload files via FTP:**
   - Connect to your hosting server
   - Upload all files to `public_html` or `www` directory
   - Maintain directory structure

2. **Configure domain:**
   - Point domain DNS to hosting server
   - Wait for DNS propagation (up to 48 hours)

3. **Set up SSL:**
   - Enable AutoSSL in cPanel
   - Or install Let's Encrypt certificate

## Full Stack Deployment (Future)

When backend is implemented:

### Option 1: Cloud Platform (Recommended)

#### AWS Deployment

1. **Frontend (S3 + CloudFront):**

```bash
# Build frontend
npm run build

# Deploy to S3
aws s3 sync ./dist s3://kalakrutianand-frontend
aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths "/*"
```

2. **Backend (EC2 or Lambda):**

```bash
# SSH to EC2 instance
ssh -i key.pem ec2-user@your-instance-ip

# Clone and setup
git clone https://github.com/margish2/KalaKrutiAnand.git
cd KalaKrutiAnand
npm install
pm2 start server.js
```

3. **Database (RDS):**
   - Create PostgreSQL RDS instance
   - Configure security groups
   - Run migrations
   - Update connection string in `.env`

#### Google Cloud Platform

1. **Frontend (Cloud Storage + CDN):**

```bash
gsutil -m rsync -r ./dist gs://kalakrutianand-frontend
```

2. **Backend (Cloud Run):**

```bash
# Build container
docker build -f docker/Dockerfile.backend -t gcr.io/PROJECT_ID/kalakruti-backend .

# Push to registry
docker push gcr.io/PROJECT_ID/kalakruti-backend

# Deploy
gcloud run deploy kalakruti-backend \
  --image gcr.io/PROJECT_ID/kalakruti-backend \
  --platform managed \
  --region us-central1
```

#### Heroku (Simple Option)

```bash
# Login to Heroku
heroku login

# Create app
heroku create kalakrutianand

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set DATABASE_URL=postgres://...

# Deploy
git push heroku main

# Run migrations
heroku run npm run migrate
```

### Option 2: VPS (DigitalOcean, Linode, etc.)

1. **Initial Server Setup:**

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib

# Install Nginx
sudo apt install nginx

# Install PM2
sudo npm install -g pm2
```

2. **Deploy Application:**

```bash
# Clone repository
cd /var/www
git clone https://github.com/margish2/KalaKrutiAnand.git
cd KalaKrutiAnand

# Install dependencies
npm install --production

# Set up environment
cp .env.example .env
nano .env  # Edit with production values

# Start with PM2
pm2 start server.js --name kalakruti
pm2 save
pm2 startup
```

3. **Configure Nginx:**

```nginx
# /etc/nginx/sites-available/kalakrutianand
server {
    listen 80;
    server_name kalakrutianand.com www.kalakrutianand.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /assets {
        alias /var/www/KalaKrutiAnand/assets;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

4. **Enable SSL with Certbot:**

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d kalakrutianand.com -d www.kalakrutianand.com
```

## Database Setup

### PostgreSQL

```sql
-- Create database
CREATE DATABASE kalakruti;

-- Create user
CREATE USER kalakruti_user WITH PASSWORD 'secure_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE kalakruti TO kalakruti_user;
```

Run migrations (when backend is ready):

```bash
npm run migrate
```

## Payment Gateway Setup

### Stripe

1. Go to https://dashboard.stripe.com
2. Get API keys from Developers > API keys
3. Set up webhooks:
   - Endpoint: `https://kalakrutianand.com/api/webhooks/stripe`
   - Events: `payment_intent.succeeded`, `payment_intent.failed`
4. Add keys to `.env`

### Razorpay

1. Go to https://dashboard.razorpay.com
2. Get API keys from Settings > API Keys
3. Set up webhooks:
   - Endpoint: `https://kalakrutianand.com/api/webhooks/razorpay`
   - Events: `payment.captured`, `payment.failed`
4. Add keys to `.env`

## Email Service Setup

### SendGrid

1. Create account at https://sendgrid.com
2. Create API key with Mail Send permission
3. Verify sender email
4. Add to `.env`:

```
EMAIL_SERVICE=sendgrid
EMAIL_API_KEY=SG.xxxxxxxx
EMAIL_FROM=noreply@kalakrutianand.com
```

## Monitoring & Logging

### Application Monitoring

```bash
# PM2 monitoring
pm2 monit

# PM2 logs
pm2 logs kalakruti
```

### Error Tracking

Recommended services:

- Sentry (https://sentry.io)
- Rollbar (https://rollbar.com)
- LogRocket (https://logrocket.com)

## Backup Strategy

### Database Backups

```bash
# Daily backup script
#!/bin/bash
BACKUP_DIR="/backups/database"
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump kalakruti > "$BACKUP_DIR/kalakruti_$DATE.sql"

# Keep only last 30 days
find $BACKUP_DIR -name "*.sql" -mtime +30 -delete
```

### File Backups

```bash
# Backup uploaded files
rsync -avz /var/www/KalaKrutiAnand/assets s3://kalakruti-backups/
```

## Performance Optimization

1. **Enable Gzip compression** (Nginx):

```nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript;
```

2. **Set up CDN** (Cloudflare, CloudFront):
   - Point DNS to CDN
   - Configure caching rules
   - Enable auto-minification

3. **Image optimization**:
   - Use WebP format
   - Implement lazy loading
   - Compress images

4. **Database optimization**:
   - Add indexes
   - Enable query caching
   - Use connection pooling

## Security Checklist

- [ ] Environment variables secured
- [ ] SSL certificate installed
- [ ] Firewall configured (only ports 80, 443, 22 open)
- [ ] Database not publicly accessible
- [ ] Strong passwords for all accounts
- [ ] Regular security updates
- [ ] Rate limiting enabled
- [ ] CORS properly configured
- [ ] Content Security Policy headers set
- [ ] SQL injection protection (use parameterized queries)
- [ ] XSS protection enabled

## Continuous Deployment

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2

      - name: Deploy to server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.HOST }}
          username: ${{ secrets.USERNAME }}
          key: ${{ secrets.SSH_KEY }}
          script: |
            cd /var/www/KalaKrutiAnand
            git pull
            npm install --production
            pm2 restart kalakruti
```

## Maintenance

### Regular Tasks

- Daily: Check error logs
- Weekly: Review performance metrics
- Monthly: Update dependencies
- Quarterly: Security audit
- Annually: Review and optimize database

### Updates

```bash
# Pull latest changes
cd /var/www/KalaKrutiAnand
git pull

# Install new dependencies
npm install --production

# Restart application
pm2 restart kalakruti

# Clear cache if needed
pm2 flush
```

## Troubleshooting

### Application won't start

```bash
# Check logs
pm2 logs kalakruti --lines 100

# Check port availability
sudo netstat -tulpn | grep :3000
```

### Database connection issues

```bash
# Test database connection
psql -U kalakruti_user -d kalakruti -h localhost

# Check PostgreSQL status
sudo systemctl status postgresql
```

### SSL certificate issues

```bash
# Renew certificate
sudo certbot renew

# Test renewal
sudo certbot renew --dry-run
```

## Support

For deployment issues:

- Email: tech@kalakrutianand.com
- Documentation: https://github.com/margish2/KalaKrutiAnand/wiki
