#!/bin/bash

# Gulf Youth Challenge Portal - Project Export Script
# This script packages the entire project for deployment on external servers

set -e

echo "========================================="
echo "Gulf Youth Challenge Portal Export"
echo "========================================="
echo ""

# Create export directory with timestamp
EXPORT_DIR="/tmp/gulf_youth_challenge_export_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$EXPORT_DIR"

echo "Export directory: $EXPORT_DIR"
echo ""

# Copy backend files
echo "Copying backend files..."
mkdir -p "$EXPORT_DIR/backend"
cp -r /app/backend/* "$EXPORT_DIR/backend/"

# Create backend .env.example
cat > "$EXPORT_DIR/backend/.env.example" << 'EOF'
MONGO_URL=mongodb://localhost:27017
DB_NAME=gulf_youth_production
CORS_ORIGINS=https://your-domain.com
EMERGENT_LLM_KEY=your-emergent-key-here
JWT_SECRET=your-secure-random-secret-min-32-chars
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
EOF

# Copy frontend files
echo "Copying frontend files..."
mkdir -p "$EXPORT_DIR/frontend"
cp -r /app/frontend/* "$EXPORT_DIR/frontend/"

# Create frontend .env.example
cat > "$EXPORT_DIR/frontend/.env.example" << 'EOF'
REACT_APP_BACKEND_URL=https://your-domain.com
EOF

# Copy documentation
echo "Copying documentation..."
cp /app/README.md "$EXPORT_DIR/"
cp /app/DEPLOYMENT.md "$EXPORT_DIR/"
cp /app/design_guidelines.json "$EXPORT_DIR/" 2>/dev/null || true

# Create project structure file
echo "Creating project structure documentation..."
cat > "$EXPORT_DIR/PROJECT_STRUCTURE.txt" << 'EOF'
Gulf Youth Challenge Portal - Project Structure

/
├── backend/
│   ├── server.py              # Main FastAPI application with all routes
│   ├── requirements.txt       # Python dependencies
│   ├── .env.example          # Environment variables template
│   └── .env                  # (Create from .env.example)
│
├── frontend/
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── Header.js
│   │   │   ├── Footer.js
│   │   │   ├── ChatBot.js
│   │   │   └── ui/           # Shadcn UI components
│   │   ├── pages/            # Page components
│   │   │   ├── HomePage.js
│   │   │   ├── LoginPage.js
│   │   │   ├── RegisterPage.js
│   │   │   └── DashboardPage.js
│   │   ├── context/          # React Context providers
│   │   │   ├── AuthContext.js
│   │   │   └── LanguageContext.js
│   │   ├── utils/            # Utility functions
│   │   │   └── api.js
│   │   ├── i18n.js           # Internationalization config
│   │   ├── App.js            # Main app component
│   │   ├── App.css           # Global styles
│   │   └── index.css         # Tailwind CSS
│   ├── public/               # Static assets
│   ├── package.json          # Node dependencies
│   ├── tailwind.config.js    # Tailwind configuration
│   ├── .env.example          # Environment variables template
│   └── .env                  # (Create from .env.example)
│
├── README.md                 # Project overview and features
├── DEPLOYMENT.md             # Deployment guide
├── design_guidelines.json    # Design system specifications
└── PROJECT_STRUCTURE.txt     # This file

Quick Start:
1. Set up MongoDB (local or cloud)
2. Backend: cd backend && pip install -r requirements.txt && uvicorn server:app --reload
3. Frontend: cd frontend && yarn install && yarn start
4. Access: http://localhost:3000

For detailed deployment instructions, see DEPLOYMENT.md
EOF

# Create installation script
echo "Creating installation script..."
cat > "$EXPORT_DIR/install.sh" << 'EOF'
#!/bin/bash

echo "========================================="
echo "Gulf Youth Challenge Portal Installation"
echo "========================================="
echo ""

# Check for required commands
command -v python3 >/dev/null 2>&1 || { echo "Python 3 is required but not installed. Aborting." >&2; exit 1; }
command -v node >/dev/null 2>&1 || { echo "Node.js is required but not installed. Aborting." >&2; exit 1; }
command -v yarn >/dev/null 2>&1 || { echo "Yarn is required but not installed. Installing..." >&2; npm install -g yarn; }

echo "✓ All required tools are installed"
echo ""

# Backend setup
echo "Setting up backend..."
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
pip install emergentintegrations --extra-index-url https://d33sy5i8bnduwe.cloudfront.net/simple/

if [ ! -f .env ]; then
    echo "Creating .env from .env.example..."
    cp .env.example .env
    echo "⚠️  Please edit backend/.env with your configuration"
fi

cd ..
echo "✓ Backend setup complete"
echo ""

# Frontend setup
echo "Setting up frontend..."
cd frontend
yarn install

if [ ! -f .env ]; then
    echo "Creating .env from .env.example..."
    cp .env.example .env
    echo "⚠️  Please edit frontend/.env with your backend URL"
fi

cd ..
echo "✓ Frontend setup complete"
echo ""

echo "========================================="
echo "Installation Complete!"
echo "========================================="
echo ""
echo "Next steps:"
echo "1. Configure backend/.env with your MongoDB URL and other settings"
echo "2. Configure frontend/.env with your backend URL"
echo "3. Start backend: cd backend && source venv/bin/activate && uvicorn server:app --reload"
echo "4. Start frontend: cd frontend && yarn start"
echo ""
echo "For production deployment, see DEPLOYMENT.md"
EOF

chmod +x "$EXPORT_DIR/install.sh"

# Create archive
echo ""
echo "Creating archive..."
cd /tmp
ARCHIVE_NAME="gulf_youth_challenge_$(date +%Y%m%d_%H%M%S).tar.gz"
tar -czf "$ARCHIVE_NAME" "$(basename $EXPORT_DIR)"

echo ""
echo "========================================="
echo "Export Complete!"
echo "========================================="
echo ""
echo "Archive created: /tmp/$ARCHIVE_NAME"
echo "Size: $(du -h /tmp/$ARCHIVE_NAME | cut -f1)"
echo ""
echo "To extract on another server:"
echo "  tar -xzf $ARCHIVE_NAME"
echo "  cd $(basename $EXPORT_DIR)"
echo "  ./install.sh"
echo ""
echo "Archive will be available for download at:"
echo "  /tmp/$ARCHIVE_NAME"
echo ""
