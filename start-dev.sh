#!/bin/bash
# MaitriBandhan - Unified Development Server Startup Script
# Starts both frontend (Vite) and backend (FastAPI) servers

set -e

echo "================================================"
echo "MaitriBandhan - Development Environment Startup"
echo "================================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Python virtual environment exists
if [ ! -d "venv" ]; then
    echo -e "${YELLOW}Creating Python virtual environment...${NC}"
    python3 -m venv venv
    echo -e "${GREEN}✓ Virtual environment created${NC}"
fi

# Activate virtual environment
echo -e "${BLUE}Activating virtual environment...${NC}"
source venv/bin/activate
echo -e "${GREEN}✓ Virtual environment activated${NC}"

# Install Python dependencies
echo ""
echo -e "${BLUE}Installing Python dependencies...${NC}"
pip install -q -r requirements.txt
echo -e "${GREEN}✓ Python dependencies installed${NC}"

# Install Node dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo ""
    echo -e "${BLUE}Installing Node.js dependencies...${NC}"
    npm install --silent
    echo -e "${GREEN}✓ Node.js dependencies installed${NC}"
fi

# Start backend in background
echo ""
echo -e "${BLUE}Starting FastAPI backend...${NC}"
cd backend
python main.py > /tmp/backend.log 2>&1 &
BACKEND_PID=$!
cd ..
sleep 2
echo -e "${GREEN}✓ Backend started (PID: $BACKEND_PID)${NC}"
echo "  📍 FastAPI: http://127.0.0.1:8000"
echo "  📍 Swagger UI: http://127.0.0.1:8000/docs"

# Start frontend in background
echo ""
echo -e "${BLUE}Starting Vite frontend...${NC}"
npm run dev > /tmp/frontend.log 2>&1 &
FRONTEND_PID=$!
sleep 3
echo -e "${GREEN}✓ Frontend started (PID: $FRONTEND_PID)${NC}"
echo "  📍 Frontend: http://127.0.0.1:5173"

echo ""
echo "================================================"
echo -e "${GREEN}Both servers are running!${NC}"
echo "================================================"
echo ""
echo "Frontend Logs:  tail -f /tmp/frontend.log"
echo "Backend Logs:   tail -f /tmp/backend.log"
echo ""
echo "To stop servers:"
echo "  kill $FRONTEND_PID  # Stop frontend"
echo "  kill $BACKEND_PID   # Stop backend"
echo ""
echo "Press Ctrl+C to stop tailing logs (servers continue running)"

# Tail logs from both servers
tail -f /tmp/frontend.log /tmp/backend.log
