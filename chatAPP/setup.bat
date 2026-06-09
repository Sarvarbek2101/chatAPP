@echo off
echo 🚀 Setting up Real-Time Chat Application
echo ========================================

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js v16 or higher.
    exit /b 1
)

echo ✅ Node.js is installed: 
node --version

REM Check if PostgreSQL is installed
where psql >nul 2>nul
if %errorlevel% neq 0 (
    echo ⚠️  PostgreSQL is not installed. You'll need to install PostgreSQL separately.
    echo    Please install PostgreSQL v12 or higher and create a database named 'chat_app'
) else (
    echo ✅ PostgreSQL is installed: 
    psql --version
)

echo.
echo 📦 Installing backend dependencies...
cd backend
call npm install
if %errorlevel% equ 0 (
    echo ✅ Backend dependencies installed successfully
) else (
    echo ❌ Failed to install backend dependencies
    exit /b 1
)

echo.
echo 📦 Installing frontend dependencies...
cd ..\frontend
call npm install
if %errorlevel% equ 0 (
    echo ✅ Frontend dependencies installed successfully
) else (
    echo ❌ Failed to install frontend dependencies
    exit /b 1
)

echo.
echo 📁 Setting up environment files...
cd ..\backend
if not exist .env (
    copy .env.example .env
    echo ✅ Created backend .env file
    echo    ⚠️  Please edit backend\.env with your database credentials
) else (
    echo ✅ Backend .env file already exists
)

cd ..\frontend
if not exist .env (
    copy .env.example .env
    echo ✅ Created frontend .env file
) else (
    echo ✅ Frontend .env file already exists
)

echo.
echo 📋 Setup Summary:
echo -----------------
echo ✅ Project structure created
echo ✅ Dependencies installed
echo ✅ Environment files configured
echo.
echo 📝 Next steps:
echo 1. Edit backend\.env with your PostgreSQL credentials
echo 2. Create PostgreSQL database:
echo    createdb chat_app
echo 3. Run database schema:
echo    psql -d chat_app -f backend\database\schema.sql
echo.
echo 🚀 To start the application:
echo    Terminal 1 ^(backend^): cd backend ^&^& npm run dev
echo    Terminal 2 ^(frontend^): cd frontend ^&^& npm start
echo.
echo 🌐 Access the application at:
echo    Frontend: http://localhost:3000
echo    Backend API: http://localhost:5000
echo.
echo 🎉 Setup complete! Happy chatting! 💬
pause