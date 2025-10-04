#!/bin/bash

# Expense Management System Startup Script

echo "🚀 Starting Expense Management System..."

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python -m venv venv
fi

# Activate virtual environment
echo "🔧 Activating virtual environment..."
source venv/bin/activate

# Install backend dependencies
echo "📥 Installing backend dependencies..."
cd backend
pip install -r requirements.txt

# Run migrations
echo "🗄️ Running database migrations..."
python manage.py makemigrations
python manage.py migrate

# Create demo data
echo "🎭 Creating demo data..."
python manage.py setup_demo_data

# Start backend server in background
echo "🔧 Starting Django server..."
python manage.py runserver 8000 &
BACKEND_PID=$!

# Wait for backend to start
sleep 5

# Install frontend dependencies
echo "📥 Installing frontend dependencies..."
cd ../frontend
npm install

# Start frontend server
echo "🎨 Starting React development server..."
npm start &
FRONTEND_PID=$!

echo "✅ System started successfully!"
echo "🌐 Backend: http://localhost:8000"
echo "🎨 Frontend: http://localhost:3000"
echo "👤 Demo Admin: admin@demo.com / admin123"
echo "👤 Demo Manager: manager1@demo.com / manager123"
echo "👤 Demo Employee: employee1@demo.com / employee123"

# Function to cleanup on exit
cleanup() {
    echo "🛑 Shutting down servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit
}

# Trap Ctrl+C
trap cleanup SIGINT

# Wait for processes
wait
