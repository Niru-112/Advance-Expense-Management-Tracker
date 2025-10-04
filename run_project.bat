@echo off
echo 🚀 Starting Expense Management System...

REM Install Python packages globally
echo 📥 Installing Python dependencies...
pip install Django djangorestframework djangorestframework-simplejwt django-cors-headers requests python-decouple

REM Navigate to backend
cd backend

REM Run migrations
echo 🗄️ Running database migrations...
python manage.py makemigrations
python manage.py migrate

REM Create demo data
echo 🎭 Creating demo data...
python manage.py setup_demo_data

REM Start Django server
echo 🔧 Starting Django server...
start "Django Server" cmd /k "python manage.py runserver 8000"

REM Wait a moment
timeout /t 3 /nobreak > nul

REM Navigate to frontend
cd ..\frontend

REM Install Node packages
echo 📥 Installing Node dependencies...
npm install

REM Start React server
echo 🎨 Starting React development server...
start "React Server" cmd /k "npm start"

echo ✅ System started successfully!
echo 🌐 Backend: http://localhost:8000
echo 🎨 Frontend: http://localhost:3000
echo 👤 Demo Admin: admin@demo.com / admin123
echo 👤 Demo Manager: manager1@demo.com / manager123
echo 👤 Demo Employee: employee1@demo.com / employee123

pause
