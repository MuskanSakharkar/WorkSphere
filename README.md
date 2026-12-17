# WorkSphere — Employee Management System

WorkSphere is a full-stack employee management application designed to simplify workforce administration through a centralized and user-friendly platform. It enables users to manage employee records, monitor workforce statistics, import employee data in bulk, and generate reports in multiple file formats.

This project was developed as part of the ExcelR Full Stack Development Training Program.

## Key Features

### User Authentication
- User registration and login
- Session-based authentication
- BCrypt password hashing
- CSRF protection
- Protected application routes
- Secure logout

### Dashboard
- Total employee count
- Active and inactive employee statistics
- Department-wise employee distribution
- Recently added employees

### Employee Management
- Add, view, update and delete employee records
- Search employees by name, email, department or designation
- Filter employees by department and employment status
- Paginated employee directory
- Employee data validation
- Duplicate email prevention

### Bulk Data Import
- Import CSV, Excel (.xlsx) and Excel (.xls) files
- File selection and drag-and-drop support
- Employee data preview before importing
- Update or skip existing employees
- Duplicate record detection
- Row-level validation and error reporting
- Import summary with added, updated, skipped and failed record counts
- Downloadable CSV template

### Data Export
- PDF reports
- Formatted Excel spreadsheets
- CSV files
- Export all employees or filtered employee records

### User Interface
- Responsive dashboard layout
- Mobile-friendly navigation
- Interactive forms and confirmation dialogs
- Loading indicators and feedback notifications
- Consistent WorkSphere branding

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| UI and Styling | Bootstrap, React Bootstrap, CSS, React Icons |
| Routing | React Router |
| API Communication | Axios |
| Backend | Java 17, Spring Boot, Spring MVC |
| Security | Spring Security, BCrypt, CSRF Protection |
| Database | MySQL |
| ORM | Spring Data JPA, Hibernate |
| Excel Processing | Apache POI |
| CSV Processing | Papa Parse |
| PDF Generation | jsPDF, jsPDF-AutoTable |
| Build Tools | Maven, npm |
| API Testing | Postman |
| Development Tools | Spring Tool Suite, Visual Studio Code, MySQL Workbench |
| Version Control | Git and GitHub |

## Application Screenshots

### Login and Registration

| Login | Registration |
|---|---|
| ![Login Page](screenshots/login.png) | ![Registration Page](screenshots/register.png) |

### Overview Dashboard

![Overview Dashboard](screenshots/dashboard.png)

### Employee Directory

![Employee Directory](screenshots/employees.png)

### Employee Management

![Add Employee Form](screenshots/add-employee.png)

### Bulk Employee Import

| Import Preview | Import Result |
|---|---|
| ![Import Preview](screenshots/import-preview.png) | ![Import Result](screenshots/import-result.png) |

### Employee Data Export

![Export Options](screenshots/export-options.png)

### Generated PDF Report

![PDF Report](screenshots/pdf-report.png)

### Responsive Mobile Interface

<img src="screenshots/mobile-dashboard.png" alt="Mobile Dashboard" width="320" />

## Application Architecture

WorkSphere follows a layered architecture that separates the user interface, business logic and database operations.

```text
React Frontend
      |
      | REST API / Axios
      v
Spring Security
      |
      v
Controller Layer
      |
      v
Service Layer
      |
      v
Repository Layer
      |
      v
MySQL Database
```

The frontend communicates with the backend through REST APIs. Spring Security manages authentication and request protection, while Spring Data JPA handles database operations.

## Project Structure

```text
WorkSphere/
|
|-- backend/
|   |-- src/
|   |   |-- main/
|   |   |   |-- java/com/worksphere/backend/
|   |   |   |   |-- config/
|   |   |   |   |-- controller/
|   |   |   |   |-- dto/
|   |   |   |   |-- entity/
|   |   |   |   |-- repository/
|   |   |   |   |-- service/
|   |   |   |   |-- validation/
|   |   |   |   |-- BackendApplication.java
|   |   |   |-- resources/
|   |   |       |-- application.properties
|   |   |-- test/
|   |-- pom.xml
|   |-- mvnw
|   |-- mvnw.cmd
|
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |-- context/
|   |   |-- pages/
|   |   |-- routes/
|   |   |-- styles/
|   |   |-- utils/
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |   |-- index.css
|   |-- package.json
|   |-- package-lock.json
|   |-- index.html
|
|-- screenshots/
|-- WorkSphere_API.postman_collection.json
|-- .gitignore
|-- README.md
```

## Getting Started

### Prerequisites

Ensure the following software is installed:

- JDK 17 or a compatible newer version
- Node.js 24 LTS
- npm
- MySQL Server
- Git

Postman and MySQL Workbench are optional but recommended for API testing and database management.

### 1. Clone the Repository

Clone this repository using its GitHub URL and open the WorkSphere project folder.

### 2. Configure the Database

Open MySQL Workbench or the MySQL command-line client and execute:

```sql
CREATE DATABASE IF NOT EXISTS worksphere_db;
```

The application automatically creates the required database tables using Hibernate.

The database configuration is available in:

```text
backend/src/main/resources/application.properties
```

The default configuration uses:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/worksphere_db
spring.datasource.username=root
spring.datasource.password=${DB_PASSWORD}
```

Update the database username if your MySQL configuration uses a different account.

### 3. Start the Backend

Open a terminal in the backend directory:

```powershell
cd backend
```

Set the database password as an environment variable using PowerShell:

```powershell
$env:DB_PASSWORD = Read-Host "Enter MySQL password" -MaskInput
```

Start the Spring Boot application:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend runs at:

```text
http://localhost:8181
```

Alternatively, the backend can be started using Spring Tool Suite by configuring the DB_PASSWORD environment variable in the application run configuration.

### 4. Start the Frontend

Open another terminal from the project root:

```bash
cd frontend
npm ci
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

Open this URL in a web browser, create an account and sign in to access the dashboard.

Keep both the backend and frontend running while using the application.

## REST API Documentation

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/auth/csrf | Retrieve CSRF token |
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/me | Retrieve authenticated user |
| POST | /api/auth/logout | End the user session |

### Employee APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/employees | Retrieve all employees |
| GET | /api/employees/{id} | Retrieve an employee by ID |
| POST | /api/employees | Create an employee |
| PUT | /api/employees/{id} | Update employee details |
| DELETE | /api/employees/{id} | Delete an employee |

### Import and Export APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/employees/import | Import employee records in bulk |
| POST | /api/employees/import/excel | Read and preview an Excel file |
| POST | /api/employees/import/raw | Validate and import raw employee rows |
| POST | /api/employees/export/excel | Generate an Excel spreadsheet |

PDF and CSV exports are generated on the frontend.

## Employee Data Model

| Field | Description |
|---|---|
| ID | Automatically generated unique identifier |
| Name | Employee's full name |
| Email | Unique employee email address |
| Department | Assigned department |
| Designation | Job title |
| Salary | Employee salary in INR |
| Joining Date | Employment joining date |
| Status | Active or Inactive |

## Import File Format

CSV and Excel files must contain the following column headers:

```csv
Name,Email,Department,Designation,Salary,Joining Date,Status
Sample Employee,sample@example.com,IT,Software Developer,50000,2026-12-01,Active
```

### Import Rules

- Supported formats: CSV, XLSX and XLS
- Maximum file size: 5 MB
- Maximum records per import: 5,000
- Dates must follow the YYYY-MM-DD format or use recognized Excel date cells.
- Email addresses must be valid.
- Salaries must be non-negative numeric values.
- Employment status must be Active or Inactive.
- Duplicate email addresses within an import file are detected.
- Existing employees can be updated or skipped based on the selected import option.
- Invalid employee records are reported without preventing other valid records from being imported.

## API Testing with Postman

The project includes the following Postman collection:

```text
WorkSphere_API.postman_collection.json
```

Import this file into Postman to access all 14 API requests.

Before testing:

1. Start the backend application.
2. Configure the collection's username and password variables locally.
3. Register a user if an account does not already exist.
4. Retrieve a CSRF token before registration or login.
5. Log in and retrieve a fresh CSRF token.
6. Execute the employee management and import/export requests.
7. Select a local Excel file when testing Excel import.
8. Configure the employee IDs required for filtered Excel export.
9. Log out after completing authenticated requests.

Postman must retain the session cookies generated during authentication.

## Build and Testing

### Frontend Code Quality Check

```bash
npm run lint
```

### Frontend Production Build

```bash
npm run build
```

### Backend Build

```powershell
.\mvnw.cmd clean package "-DskipTests"
```

### Backend Automated Tests

```powershell
.\mvnw.cmd test
```

The database must be available and the DB_PASSWORD environment variable must be configured before running backend tests that require database access.

### Functional Testing

The application was manually tested for:

- Registration, login and logout
- Protected routes and session handling
- Employee CRUD operations
- Search, filtering and pagination
- CSV and Excel import
- Duplicate and invalid record handling
- PDF, Excel and CSV export
- Dashboard updates
- Responsive layouts using browser device emulation

Frontend linting and frontend and backend builds were completed successfully.

## Security Considerations

- User passwords are hashed using BCrypt.
- Authentication is managed through Spring Security sessions.
- CSRF protection is enabled for state-changing requests.
- Employee APIs require authentication.
- Database credentials are supplied through environment variables.
- Employee data is validated before database operations.
- Sensitive local configuration and generated files are excluded from version control.

## Current Scope and Future Enhancements

WorkSphere is a functional academic full-stack project intended for local development and demonstration.

All authenticated users currently access a shared employee directory. A production deployment would require additional authorization controls, restricted registration, secure deployment configuration and more comprehensive testing.

Potential future enhancements include:

- Role-based access control
- Employee profile photographs
- Attendance and leave management
- Advanced workforce analytics
- Audit logs
- Server-side pagination
- Cloud deployment
- Additional automated and cross-browser testing

## Developer

**Muskan Sahkarkar**

B.Sc. Information Technology

Developed as part of the ExcelR Full Stack Development Training Program.

## Acknowledgements

Special thanks to ExcelR and trainer Harish Sir for the guidance and learning provided throughout the Full Stack Development Training Program.

WorkSphere was developed to apply the concepts learned during the training through an independently designed employee management application.