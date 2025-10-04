# Expense Management System

A complete full-stack expense management system with Django backend and React frontend, featuring multi-level approval workflows, OCR receipt scanning, currency conversion, and offline-first PWA capabilities.

## 🚀 Features

### Backend (Django + Django REST Framework)
- **Authentication & User Management**: JWT-based auth with role-based access control
- **Multi-level Approval Workflows**: Configurable approval rules and sequences
- **OCR Receipt Scanning**: Automatic field extraction from receipt images
- **Currency Conversion**: Real-time exchange rates with caching
- **Analytics & Reporting**: Comprehensive expense analytics and reporting
- **Offline Sync**: Background sync for offline expense submissions

### Frontend (React + Tailwind + Zustand)
- **Admin Dashboard**: User management, expense oversight, analytics
- **Manager Dashboard**: Team management, approval workflows, reporting
- **Employee Dashboard**: Expense submission, OCR integration, offline support
- **PWA Support**: Offline-first capabilities with service workers
- **Real-time Notifications**: Toast alerts and status updates
- **Responsive Design**: Mobile-first design with Tailwind CSS

## 🛠 Tech Stack

### Backend
- Django 4.2.7
- Django REST Framework 3.14.0
- PostgreSQL (with SQLite fallback)
- JWT Authentication (djangorestframework-simplejwt)
- OCR (pytesseract)
- Celery + Redis (for background tasks)

### Frontend
- React 18.2.0
- Tailwind CSS 3.2.7
- Zustand (state management)
- React Router DOM 6.8.1
- React Hook Form 7.43.1
- Lucide React (icons)
- Recharts (charts)

## 📦 Installation

### Prerequisites
- Python 3.8+
- Node.js 16+
- PostgreSQL (optional, SQLite fallback available)
- Redis (for background tasks)

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd expense-management
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

4. **Environment configuration**
   Create a `.env` file in the backend directory:
   ```env
   SECRET_KEY=your-secret-key-here
   DEBUG=True
   USE_POSTGRES=True
   
   # Database Settings (PostgreSQL)
   DB_NAME=expense_management
   DB_USER=postgres
   DB_PASSWORD=password
   DB_HOST=localhost
   DB_PORT=5432
   
   # Redis Settings
   REDIS_URL=redis://localhost:6379/0
   
   # OCR Settings
   TESSERACT_CMD=tesseract
   ```

5. **Database setup**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   python manage.py createsuperuser
   ```

6. **Run the server**
   ```bash
   python manage.py runserver
   ```

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment configuration**
   Create a `.env` file in the frontend directory:
   ```env
   REACT_APP_API_URL=http://localhost:8000/api
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

## 🎯 Usage

### Getting Started

1. **Sign Up**: Create an admin account to get started
2. **Company Setup**: The system automatically creates a company based on your country selection
3. **User Management**: Admins can create and manage users, assign roles and managers
4. **Expense Submission**: Employees can submit expenses with OCR receipt scanning
5. **Approval Workflow**: Managers and admins can approve/reject expenses
6. **Analytics**: View comprehensive analytics and reports

### User Roles

- **Admin**: Full system access, user management, analytics
- **Manager**: Team management, expense approvals, team analytics
- **Employee**: Expense submission, personal expense tracking

### Key Features

#### OCR Receipt Scanning
- Upload receipt images (PNG, JPG, PDF)
- Automatic field extraction (amount, date, description, category)
- Auto-fill expense forms

#### Multi-level Approval
- Configurable approval rules
- Sequential, percentage-based, and hybrid workflows
- Real-time approval tracking

#### Offline Support
- Submit expenses offline
- Automatic sync when back online
- PWA capabilities for mobile use

#### Currency Conversion
- Real-time exchange rates
- Automatic conversion to company currency
- Support for major currencies

## 🔧 Configuration

### Approval Rules
Configure approval workflows in the admin panel:
- **Sequential**: Manager hierarchy-based approvals
- **Percentage**: Amount-based approval thresholds
- **Specific**: Custom approver assignments
- **Hybrid**: Combination of different rules

### OCR Setup
For OCR functionality, install Tesseract:
```bash
# Ubuntu/Debian
sudo apt-get install tesseract-ocr

# macOS
brew install tesseract

# Windows
# Download from: https://github.com/UB-Mannheim/tesseract/wiki
```

### Redis Setup
For background tasks and caching:
```bash
# Ubuntu/Debian
sudo apt-get install redis-server

# macOS
brew install redis

# Windows
# Download from: https://github.com/microsoftarchive/redis/releases
```

## 📱 PWA Features

The application is a Progressive Web App with:
- Offline functionality
- Installable on mobile devices
- Background sync
- Push notifications (configurable)

## 🧪 Testing

### Backend Tests
```bash
cd backend
python manage.py test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 🚀 Deployment

### Backend Deployment
1. Set up PostgreSQL database
2. Configure environment variables
3. Run migrations
4. Deploy with Gunicorn + Nginx

### Frontend Deployment
1. Build the production bundle
2. Deploy to static hosting (Netlify, Vercel, etc.)
3. Configure service worker

## 📊 API Documentation

### Authentication
- `POST /api/auth/signup/` - User registration
- `POST /api/auth/login/` - User login
- `POST /api/auth/token/refresh/` - Token refresh

### Expenses
- `GET /api/expenses/` - List expenses
- `POST /api/expenses/` - Create expense
- `PUT /api/expenses/{id}/` - Update expense
- `POST /api/expenses/{id}/submit/` - Submit for approval
- `POST /api/expenses/{id}/approve/` - Approve/reject expense

### OCR & Currency
- `POST /api/expenses/ocr/` - Process receipt image
- `GET /api/expenses/currency/convert/` - Convert currency

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Contact the development team

## 🔄 Changelog

### v1.0.0
- Initial release
- Complete expense management system
- Multi-level approval workflows
- OCR receipt scanning
- PWA capabilities
- Analytics and reporting
