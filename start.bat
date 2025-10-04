@echo off
echo 🚀 Starting Expense Management System...

REM Check if virtual environment exists
if not exist "venv" (
    echo 📦 Creating virtual environment...
    python -m venv venv
)

REM Activate virtual environment
echo 🔧 Activating virtual environment...
call venv\Scripts\activate.bat

REM Install backend dependencies
echo 📥 Installing backend dependencies...
cd backend
pip install -r requirements.txt

REM Run migrations
echo 🗄️ Running database migrations...
python manage.py makemigrations
python manage.py migrate

REM Create demo data
echo 🎭 Creating demo data...
python manage.py setup_demo_data

REM Start backend server in background
echo 🔧 Starting Django server...
start "Django Server" cmd /k "python manage.py runserver 8000"

REM Wait for backend to start
timeout /t 5 /nobreak > nul

REM Install frontend dependencies
echo 📥 Installing frontend dependencies...
cd ..\frontend
npm install

REM Start frontend server
echo 🎨 Starting React development server...
start "React Server" cmd /k "npm start"

echo ✅ System started successfully!
echo 🌐 Backend: http://localhost:8000
echo 🎨 Frontend: http://localhost:3000
echo 👤 Demo Admin: admin@demo.com / admin123
echo 👤 Demo Manager: manager1@demo.com / manager123
echo 👤 Demo Employee: employee1@demo.com / employee123

pause
