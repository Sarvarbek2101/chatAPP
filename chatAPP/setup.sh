#!/bin/bash

echo "🚀 Setting up Real-Time Chat Application"
echo "========================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v16 or higher."
    exit 1
fi

echo "✅ Node.js is installed: $(node --version)"

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL is not installed. You'll need to install PostgreSQL separately."
    echo "   Please install PostgreSQL v12 or higher and create a database named 'chat_app'"
else
    echo "✅ PostgreSQL is installed: $(psql --version | head -n1)"
fi

echo ""
echo "📦 Installing backend dependencies..."
cd backend
npm install
if [ $? -eq 0 ]; then
    echo "✅ Backend dependencies installed successfully"
else
    echo "❌ Failed to install backend dependencies"
    exit 1
fi

echo ""
echo "📦 Installing frontend dependencies..."
cd ../frontend
npm install
if [ $? -eq 0 ]; then
    echo "✅ Frontend dependencies installed successfully"
else
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi

echo ""
echo "📁 Setting up environment files..."
cd ../backend
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ Created backend .env file"
    echo "   ⚠️  Please edit backend/.env with your database credentials"
else
    echo "✅ Backend .env file already exists"
fi

cd ../frontend
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ Created frontend .env file"
else
    echo "✅ Frontend .env file already exists"
fi

echo ""
echo "📋 Setup Summary:"
echo "-----------------"
echo "✅ Project structure created"
echo "✅ Dependencies installed"
echo "✅ Environment files configured"
echo ""
echo "📝 Next steps:"
echo "1. Edit backend/.env with your PostgreSQL credentials"
echo "2. Create PostgreSQL database:"
echo "   createdb chat_app"
echo "3. Run database schema:"
echo "   psql -d chat_app -f backend/database/schema.sql"
echo ""
echo "🚀 To start the application:"
echo "   Terminal 1 (backend): cd backend && npm run dev"
echo "   Terminal 2 (frontend): cd frontend && npm start"
echo ""
echo "🌐 Access the application at:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:5000"
echo ""
echo "🎉 Setup complete! Happy chatting! 💬"