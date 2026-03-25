# Employee Management System

A system for HR to manage employees information


A full-featured, production-ready employee management system built with Django REST Framework and modern web technologies. This application provides complete CRUD operations with robust validation, search functionality, and a sleek dark-themed user interface.

## Table of Contents
-[Overview](#OVERVIEW)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Installation Guide](#installation-guide)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Deployment](#deployment)
- [Screenshots](#screenshots)
- [Contributing](#contributing)
- [License](#license)

###  OVERVIEW

### 1. Landing Page
![Landing Page](static/Images/landing.jpg)

### 2. Add New Employee
![Add Employee](static/Images/new.jpg)

### 3. Edit Employee
![Edit Employee](static/Images/edit.jpg)

### 4. View Employee Details
![View Employee](static/Images/view.jpg)

### 5. Search and Filters
![Search Filters](static/Images/search.jpg)

### 6. Duplicate Email Validation
![Duplicate Email](static/Images/emails.jpg)

### 7. Delete Employee
![Delete Employee](static/Images/delete.jpg)

### 8. System Terminal
![Terminal](static/Images/BTS.jpg)

##  Features

### Backend Features
- **Complete CRUD Operations**: Create, Read, Update, and Delete employee records
- **RESTful API**: Well-structured REST endpoints with proper HTTP methods and status codes
- **Layered Architecture**: Clean separation between Controller, Service, and Repository layers
- **Comprehensive Validation**:
  - Email format validation with typo detection
  - Required field validation (first name, last name, email, department)
  - Salary must be greater than zero
  - Unique email enforcement
- **Custom Database Queries**:
  - Filter employees by department
  - Filter employees by salary threshold
- **Global Exception Handling**: Consistent error response format with meaningful messages
- **Database Support**: SQLite (development) with easy migration to PostgreSQL/MySQL

### Frontend Features
- **Modern UI**: Clean, professional dark-themed interface
- **Responsive Design**: Fully responsive layout that works on desktop, tablet, and mobile
- **Real-time Statistics Dashboard**: Displays total employees, department count, and average salary
- **Advanced Search**: Search employees by ID, name, email, or department
- **Modal Views**: Popup modal for viewing detailed employee information
- **Inline Editing**: Edit employee details without page refresh
- **Instant Feedback**: Success/error messages with auto-dismiss
- **Kenyan Shilling (KSH) Currency**: Salary displayed in KSH format

### Security & Error Handling
- **Input Sanitization**: All user inputs are validated and sanitized
- **Comprehensive Error Messages**: User-friendly error messages for validation failures
- **Network Error Handling**: Graceful handling of server connection issues
- **Duplicate Detection**: Clear messages for duplicate email entries

## Technology Stack

### Backend
- **Django 5.2.5**: Python web framework
- **Django REST Framework**: API development
- **SQLite**: Development database (production-ready with PostgreSQL)
- **Python 3.11+**: Programming language

### Frontend
- **HTML5**: Semantic markup
- **CSS3**: Custom styling with modern features
  - Flexbox and Grid layouts
  - CSS animations and transitions
  - Responsive design
- **JavaScript (ES6+)**: 
  - Async/await for API calls
  - Dynamic DOM manipulation
  - Real-time search filtering

### Development Tools
- **Git**: Version control
- **Virtual Environment**: Python dependency isolation

##  Project Structure
```
employee-management-system/
├── employee_management/ # Django project settings
│ ├── init.py
│ ├── settings.py # Project configuration
│ ├── urls.py # Main URL routing
│ └── wsgi.py # WSGI configuration
├── employees/ # Main application
│ ├── migrations/ # Database migrations
│ ├── init.py
│ ├── models.py # Employee data model
│ ├── views.py # API endpoints
│ ├── services.py # Business logic layer
│ ├── repository.py # Data access layer
│ └── exceptions.py # Custom exceptions
├── templates/ # HTML templates
│ └── index.html # Main interface
├── static/ # Static files
│ ├── css/
│ │ └── style.css # Custom styling
│ └── js/
│ └── app.js # Frontend logic
├── manage.py # Django management script
├── requirements.txt # Python dependencies
├── .gitignore # Git ignore file
└── README.md # Project documentation
```

##  Installation Guide

### Prerequisites
- Python 3.11 or higher
- pip (Python package manager)
- Git (optional, for version control)

### Step 1: Clone the Repository

```bash
git clone https://github.com/FridaPrecious/employee_management_system.git
cd employee-management-system

### Step 2: Create Virtual Environment
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python -m venv venv
source venv/bin/activate


Step 3: Install Dependencies
bash
pip install -r requirements.txt
If you don't have a requirements.txt, create it with:

bash
pip install django==5.2.5
pip freeze > requirements.txt
Step 4: Run Database Migrations
bash
python manage.py makemigrations
python manage.py migrate
Step 5: Create Superuser (Optional - for admin panel)
bash
python manage.py createsuperuser
Follow the prompts to create an admin account.

Step 6: Collect Static Files
bash
python manage.py collectstatic
Type yes when prompted.

Step 7: Start the Development Server
bash
python manage.py runserver
Step 8: Access the Application
Open your browser and navigate to:

text
http://127.0.0.1:8000
Admin panel (if you created a superuser):

text
http://127.0.0.1:8000/admin

 
 API Documentation
Endpoints
Method	Endpoint	Description	Request Body	Response
POST	/api/employees	Create new employee	Employee object	201 Created
GET	/api/employees	Get all employees	-	200 OK
GET	/api/employees/{id}	Get employee by ID	-	200 OK / 404
PUT	/api/employees/{id}	Update employee	Employee object	200 OK / 404
DELETE	/api/employees/{id}	Delete employee	-	204 No Content / 404
GET	/api/employees/department/{dept}	Get employees by department	-	200 OK
GET	/api/employees/salary-above/{amount}	Get employees with salary > amount	-	200 OK
