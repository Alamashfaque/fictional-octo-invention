# Gulf Youth Challenge Portal - Deployment Guide

## Prerequisites

- Node.js 18+ and Yarn
- Python 3.11+
- MongoDB 5.0+
- Git

## Local Development Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd gulf-youth-challenge
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Install emergentintegrations
pip install emergentintegrations --extra-index-url https://d33sy5i8bnduwe.cloudfront.net/simple/

# Create .env file
cp .env.example .env
# Edit .env with your configuration

# Run the server
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
yarn install

# Create .env file
cp .env.example .env
# Edit .env with your backend URL

# Run development server
yarn start
```

### 4. MongoDB Setup

```bash
# Install MongoDB
# macOS
brew tap mongodb/brew
brew install mongodb-community@5.0

# Ubuntu/Debian
sudo apt-get install mongodb-org

# Start MongoDB
mongod --dbpath /path/to/data/directory
```

## Production Deployment

### Option 1: Traditional Server Deployment

#### Backend Deployment

1. **Server Requirements**
   - Ubuntu 20.04+ or similar Linux distribution
   - 2GB+ RAM
   - 20GB+ disk space

2. **Install Dependencies**

```bash
sudo apt update
sudo apt install python3.11 python3.11-venv python3-pip nginx supervisor
```

3. **Setup Application**

```bash
# Clone repository
cd /opt
sudo git clone <repository-url> gulf-youth-challenge
cd gulf-youth-challenge/backend

# Create virtual environment
sudo python3.11 -m venv venv
sudo venv/bin/pip install -r requirements.txt
sudo venv/bin/pip install emergentintegrations --extra-index-url https://d33sy5i8bnduwe.cloudfront.net/simple/

# Create production .env
sudo nano .env
```

4. **Configure Supervisor**

Create `/etc/supervisor/conf.d/gulf-youth-backend.conf`:

```ini
[program:gulf-youth-backend]
command=/opt/gulf-youth-challenge/backend/venv/bin/uvicorn server:app --host 0.0.0.0 --port 8001 --workers 4
directory=/opt/gulf-youth-challenge/backend
user=www-data
autostart=true
autorestart=true
stderr_logfile=/var/log/gulf-youth-backend.err.log
stdout_logfile=/var/log/gulf-youth-backend.out.log
environment=PATH="/opt/gulf-youth-challenge/backend/venv/bin"
```

```bash
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start gulf-youth-backend
```

5. **Configure Nginx**

Create `/etc/nginx/sites-available/gulf-youth-challenge`:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location /api {
        proxy_pass http://127.0.0.1:8001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        root /opt/gulf-youth-challenge/frontend/build;
        try_files $uri $uri/ /index.html;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/gulf-youth-challenge /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

6. **SSL Certificate (Let's Encrypt)**

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

#### Frontend Deployment

```bash
cd /opt/gulf-youth-challenge/frontend

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo npm install -g yarn

# Install dependencies and build
yarn install
yarn build

# Files are now in /opt/gulf-youth-challenge/frontend/build
```

### Option 2: Docker Deployment

#### Create Dockerfile for Backend

`/backend/Dockerfile`:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
RUN pip install --no-cache-dir emergentintegrations --extra-index-url https://d33sy5i8bnduwe.cloudfront.net/simple/

COPY . .

EXPOSE 8001

CMD ["uvicorn", "server:app", "--host", "0.0.0.0", "--port", "8001"]
```

#### Create Dockerfile for Frontend

`/frontend/Dockerfile`:

```dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .
RUN yarn build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Docker Compose

`docker-compose.yml`:

```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:5.0
    container_name: gulf-youth-mongodb
    volumes:
      - mongodb_data:/data/db
    environment:
      - MONGO_INITDB_DATABASE=gulf_youth_db
    ports:
      - "27017:27017"

  backend:
    build: ./backend
    container_name: gulf-youth-backend
    depends_on:
      - mongodb
    environment:
      - MONGO_URL=mongodb://mongodb:27017
      - DB_NAME=gulf_youth_db
      - EMERGENT_LLM_KEY=${EMERGENT_LLM_KEY}
      - JWT_SECRET=${JWT_SECRET}
    ports:
      - "8001:8001"

  frontend:
    build: ./frontend
    container_name: gulf-youth-frontend
    depends_on:
      - backend
    ports:
      - "80:80"

volumes:
  mongodb_data:
```

```bash
docker-compose up -d
```

### Option 3: Cloud Platform Deployment

#### Vercel (Frontend Only)

```bash
cd frontend
npm install -g vercel
vercel login
vercel --prod
```

#### Heroku (Backend)

```bash
cd backend
heroku create gulf-youth-backend
heroku addons:create mongolab
heroku config:set EMERGENT_LLM_KEY=your-key
heroku config:set JWT_SECRET=your-secret
git push heroku main
```

#### AWS (Full Stack)

1. **Backend on EC2**
   - Launch Ubuntu EC2 instance
   - Follow traditional server deployment steps
   - Configure security groups for ports 80, 443, 8001

2. **Frontend on S3 + CloudFront**
   - Build frontend: `yarn build`
   - Upload to S3 bucket
   - Configure CloudFront distribution
   - Set up Route 53 for custom domain

3. **Database on MongoDB Atlas**
   - Create cluster on MongoDB Atlas
   - Update MONGO_URL in backend .env

## Environment Configuration

### Production Backend .env

```env
MONGO_URL=mongodb://production-db-host:27017
DB_NAME=gulf_youth_production
CORS_ORIGINS=https://your-domain.com
EMERGENT_LLM_KEY=your-production-key
JWT_SECRET=your-secure-random-secret-min-32-chars
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
```

### Production Frontend .env

```env
REACT_APP_BACKEND_URL=https://your-domain.com
```

## Post-Deployment Checklist

- [ ] MongoDB is running and accessible
- [ ] Backend API is responding at `/api/health`
- [ ] Frontend loads correctly
- [ ] User registration works
- [ ] Login and 2FA flow works
- [ ] Language switching works
- [ ] Chatbot responds correctly
- [ ] File uploads work
- [ ] Admin dashboard accessible
- [ ] SSL certificate is valid
- [ ] CORS is properly configured
- [ ] All environment variables are set
- [ ] Logs are being collected
- [ ] Backups are configured

## Monitoring & Maintenance

### Logs

```bash
# Backend logs
sudo tail -f /var/log/gulf-youth-backend.out.log
sudo tail -f /var/log/gulf-youth-backend.err.log

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Database Backup

```bash
# Backup MongoDB
mongodump --db gulf_youth_production --out /backup/$(date +%Y%m%d)

# Restore MongoDB
mongorestore --db gulf_youth_production /backup/20250121
```

### Update Deployment

```bash
cd /opt/gulf-youth-challenge
sudo git pull origin main

# Backend
cd backend
sudo venv/bin/pip install -r requirements.txt
sudo supervisorctl restart gulf-youth-backend

# Frontend
cd ../frontend
yarn install
yarn build
```

## Troubleshooting

### Backend Issues

1. **Server won't start**
   - Check MongoDB connection
   - Verify .env variables
   - Check supervisor logs

2. **API returns 500 errors**
   - Check backend logs
   - Verify database connectivity
   - Check CORS configuration

### Frontend Issues

1. **Blank page**
   - Check browser console for errors
   - Verify REACT_APP_BACKEND_URL is correct
   - Check if build succeeded

2. **API calls fail**
   - Check CORS settings
   - Verify backend URL
   - Check network tab in browser

### Database Issues

1. **Connection refused**
   - Verify MongoDB is running
   - Check firewall rules
   - Verify MONGO_URL format

## Security Hardening

1. **Change default secrets**
   - Generate strong JWT_SECRET
   - Use strong MongoDB passwords

2. **Enable firewall**
   ```bash
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw enable
   ```

3. **Disable root login**
   ```bash
   sudo nano /etc/ssh/sshd_config
   # Set PermitRootLogin no
   sudo systemctl restart sshd
   ```

4. **Keep system updated**
   ```bash
   sudo apt update && sudo apt upgrade -y
   ```

5. **Configure fail2ban**
   ```bash
   sudo apt install fail2ban
   sudo systemctl enable fail2ban
   ```

## Support

For deployment assistance, contact the development team or refer to the main README.md file.