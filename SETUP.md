# MaitriBandhan - Complete Setup Guide

## Quick Start (3 Steps)

### 1. Clone Repository
```bash
git clone <repository-url>
cd MaitriBandhan
```

### 2. Create Virtual Environment
```bash
# macOS/Linux
python3 -m venv venv
source venv/bin/activate

# Windows
python -m venv venv
venv\Scripts\activate.bat
```

### 3. Run Unified Startup Script
```bash
# macOS/Linux
chmod +x start-dev.sh
./start-dev.sh

# Windows
start-dev.bat
```

That's it! Both frontend and backend will start automatically.

---

## What Gets Set Up

### Virtual Environment (Python)
- *Location*: `./venv/` (at project root)
- *Python Version*: 3.11+
- *Isolation*: Completely isolated from system Python
- *Dependencies*: All specified in root `requirements.txt`

### Frontend (Node.js/Vite)
- *Port*: 5173
- *URL*: http://localhost:5173
- *Tech*: React + TypeScript + Vite
- *Dependencies*: `package.json` (auto-installed)

### Backend (FastAPI/Python)
- *Port*: 8000
- *URL*: http://localhost:8000
- *Docs*: http://localhost:8000/docs (Swagger UI)
- *Tech*: FastAPI + SQLAlchemy + PostgreSQL/SQLite
- *Dependencies*: Root `requirements.txt` (auto-installed)

---

## Unified Requirements Structure

### Root Level: `requirements.txt`
Contains ALL Python backend dependencies:
```
fastapi, uvicorn, sqlalchemy, pydantic, pytesseract, easyocr, spacy, etc.
```

### Backend Level: `backend/requirements.txt` (Deprecated)
**Note**: No longer needed. Use root `requirements.txt` instead.

### Frontend Level: `package.json`
Contains ALL Node.js frontend dependencies.

---

## System Dependencies

Before running, ensure you have:

### Python (Required)
- Python 3.11 or higher
- Download from: https://www.python.org/downloads/

### Node.js (Required)
- **Node.js 22+** and npm 10+ (Project requires Node v22+)
- Current version: Check with `node --version`
- Download from: https://nodejs.org/

#### Upgrade Node.js

**macOS (using Homebrew)**:
```bash
brew upgrade node
# or force latest
brew install node@22
```

**Using nvm (Node Version Manager)** - Recommended:
```bash
# Install nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Install Node 22
nvm install 22
nvm use 22
nvm alias default 22

# Verify
node --version  # Should show v22.x.x
```

**Linux (Ubuntu/Debian)**:
```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**Windows**:
1. Download Node 22 LTS from https://nodejs.org/
2. Run installer and follow prompts
3. Restart terminal and verify: `node --version`

### Tesseract OCR (Required for Doctor Note Processing)

#### macOS
```bash
brew install tesseract
# Optional: Hindi language support
brew install tesseract-lang
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt-get update
sudo apt-get install tesseract-ocr tesseract-ocr-hin
```

#### Windows
1. Download installer: https://github.com/UB-Mannheim/tesseract/wiki
2. Run installer and add to PATH

### PostgreSQL (Optional - for production)

#### macOS
```bash
brew install postgresql@15
brew services start postgresql@15
```

#### Linux (Ubuntu)
```bash
sudo apt-get install postgresql postgresql-contrib
sudo service postgresql start
```

#### Docker (Recommended)
```bash
docker run -d \
  --name maitribandhan-db \
  -e POSTGRES_USER=maitribandhan \
  -e POSTGRES_PASSWORD=secure_password_123 \
  -e POSTGRES_DB=maitribandhan \
  -p 5432:5432 \
  postgres:15
```

---

## Manual Setup (If Scripts Don't Work)

### Step 1: Create Virtual Environment
```bash
python3 -m venv venv
source venv/bin/activate  # macOS/Linux
# or
venv\Scripts\activate.bat  # Windows
```

### Step 2: Install Backend Dependencies
```bash
pip install -r requirements.txt
```

### Step 3: Install Frontend Dependencies
```bash
npm install
```

### Step 4: Setup Environment Variables
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your database URL and settings
```

### Step 5: Start Backend
```bash
cd backend
python main.py
# Runs on http://localhost:8000
```

### Step 6: Start Frontend (in new terminal)
```bash
deactivate  # Optional: exit Python venv
npm run dev
# Runs on http://localhost:5173
```

---

## Project Structure

```
MaitriBandhan/
├── venv/                      # Python virtual environment (created by script)
├── node_modules/              # Node packages (created by npm install)
├── requirements.txt           # ⭐ ROOT Python requirements (NEW)
├── package.json               # Node.js dependencies
├── start-dev.sh               # ⭐ Unix startup script (NEW)
├── start-dev.bat              # ⭐ Windows startup script (NEW)
├── README.md                  # Project overview
├── SETUP.md                   # This file
│
├── src/                       # Frontend (React/TypeScript)
│   ├── components/
│   ├── pages/
│   ├── App.tsx
│   └── main.tsx
│
├── backend/                   # Backend (FastAPI/Python)
│   ├── main.py               # FastAPI entry point
│   ├── requirements.txt       # (Deprecated - use root)
│   ├── .env.example           # Example environment variables
│   ├── routes/               # API endpoints
│   ├── services/             # Business logic
│   ├── models/               # Database models
│   ├── database/             # Database configuration
│   └── utils/                # Helper functions
│
└── public/                    # Static assets
```

---

## Environment Variables

### Backend Configuration: `backend/.env`

```bash
# Server
FASTAPI_ENV=development
DEBUG=true
API_HOST=127.0.0.1
API_PORT=8000

# Database
DATABASE_URL=sqlite+aiosqlite:///./maitribandhan.db
# OR for PostgreSQL:
# DATABASE_URL=postgresql://maitribandhan:password@localhost:5432/maitribandhan

# CORS
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads

# JWT (Authentication)
SECRET_KEY=your-secret-key-change-in-production
ALGORITHM=HS256

# Note: No OpenAI or Google Cloud Vision keys needed!
# All OCR and NLP processing is done locally with open-source tools
```

---

## First Run Experience

### What to Expect

1. **Initial Setup**: 2-3 minutes (installing dependencies)
2. **Model Downloads**: ~1-2 minutes (first time only)
   - spaCy English model: ~40MB
   - EasyOCR models: ~100MB
   - NLTK data: ~100MB
3. **Subsequent Runs**: ~10 seconds (cached models)

### Verify Everything Works

#### Frontend
```bash
curl http://localhost:5173
# Should return HTML
```

#### Backend
```bash
curl http://localhost:8000/health
# Should return: {"status": "ok"}
```

#### API Documentation
Open in browser: http://localhost:8000/docs

---

## Troubleshooting

### Python Virtual Environment Issues

#### Problem: `command not found: python3`
```bash
# Install Python 3.11+
# macOS: brew install python@3.11
# Linux: sudo apt-get install python3.11
# Windows: Download from python.org
```

#### Problem: `venv/bin/activate: No such file or directory`
```bash
# Recreate virtual environment
rm -rf venv
python3 -m venv venv
source venv/bin/activate
```

### Dependency Installation Issues

#### Problem: `ModuleNotFoundError: No module named 'fastapi'`
```bash
# Make sure venv is activated
source venv/bin/activate  # macOS/Linux
venv\Scripts\activate.bat  # Windows

# Reinstall requirements
pip install -r requirements.txt
```

#### Problem: `tesseract is not installed or it's not in your PATH`
```bash
# Install Tesseract system package (see System Dependencies section)
brew install tesseract      # macOS
sudo apt-get install tesseract-ocr  # Linux
```

### Port Already in Use

#### Problem: `Address already in use: 127.0.0.1:5173` or `:8000`
```bash
# Find and kill process
# macOS/Linux
lsof -i :5173
kill -9 <PID>

# Windows
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

### Frontend Build Issues

#### Problem: `npm: command not found`
```bash
# Install Node.js 18+
# macOS: brew install node
# Linux: sudo apt-get install nodejs npm
# Windows: Download from nodejs.org
```

#### Problem: Vite port conflict
```bash
# Use different port
npm run dev -- --port 3000
```

### Database Connection Issues

#### Problem: `psycopg2.OperationalError: FATAL: database does not exist`
```bash
# Switch to SQLite for development (default)
# Edit backend/.env:
DATABASE_URL=sqlite+aiosqlite:///./maitribandhan.db

# OR create PostgreSQL database (if using PostgreSQL)
createdb -U maitribandhan maitribandhan
```

---

## Running in Production

### Database Setup
```bash
export DATABASE_URL=postgresql://user:password@prod-db.example.com:5432/maitribandhan
```

### Backend Deployment
```bash
# Install Gunicorn
pip install gunicorn

# Run with Gunicorn (4+ workers)
gunicorn -w 4 \
  -b 0.0.0.0:8000 \
  --worker-class uvicorn.workers.UvicornWorker \
  backend.main:app
```

### Frontend Build
```bash
npm run build
# Outputs to: dist/
```

### Docker Deployment
```bash
# Build image
docker build -t maitribandhan .

# Run container
docker run -p 8000:8000 -p 5173:5173 maitribandhan
```

---

## Next Steps

1. ✅ Run `./start-dev.sh` (or `start-dev.bat` on Windows)
2. 📱 Open http://localhost:5173 in your browser
3. 📚 Explore API docs at http://localhost:8000/docs
4. 💻 Start developing!

---

## Need Help?

### Documentation Files
- [BACKEND_DEPLOYMENT_GUIDE.md](BACKEND_DEPLOYMENT_GUIDE.md) - Backend setup & deployment
- [FASTAPI_BACKEND_GUIDE.md](FASTAPI_BACKEND_GUIDE.md) - Backend architecture
- [FRONTEND_FASTAPI_MIGRATION.md](FRONTEND_FASTAPI_MIGRATION.md) - Frontend integration
- [README.md](README.md) - Project overview

### External Resources
- FastAPI: https://fastapi.tiangolo.com
- Vite: https://vitejs.dev
- React: https://react.dev
- Python Virtual Environments: https://docs.python.org/3/tutorial/venv.html
