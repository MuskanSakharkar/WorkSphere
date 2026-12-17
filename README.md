
# WorkSphere — Employee Management System

WorkSphere is a full-stack employee management application designed to simplify workforce administration through a centralized and user-friendly platform. It enables users to manage employee records, monitor workforce statistics, import employee data in bulk, and generate reports in multiple file formats.

This project was developed as part of the ExcelR Full Stack Development Training Program.

## Live Demo

**Application:** [Launch WorkSphere](https://worksphere-bpee.onrender.com)

**GitHub Repository:** [WorkSphere](https://github.com/MuskanSakharkar/WorkSphere)

The application is deployed on Render using Docker, with TiDB Cloud as its cloud database.

### How to Explore the Application

1. Open the live application.
2. Register a new account.
3. Sign in to access the dashboard.
4. Explore employee management, bulk import and reporting features.

**Note:** The application is hosted on Render's free tier. The initial request may take longer to load after a period of inactivity. The cloud database is separate from the local development database.

This is a demonstration application. Please use fictional employee information and avoid entering confidential or sensitive personal data.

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
| Local Database | MySQL |
| Cloud Database | TiDB Cloud (MySQL-compatible) |
| ORM | Spring Data JPA, Hibernate |
| Excel Processing | Apache POI |
| CSV Processing | Papa Parse |
| PDF Generation | jsPDF, jsPDF-AutoTable |
| Build Tools | Maven, npm |
| Containerization | Docker |
| Cloud Hosting | Render |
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

The screenshots illustrate the application's interface and functionality using demonstration data.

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
MySQL / TiDB Cloud
```

The frontend communicates with the backend through REST APIs. Spring Security manages authentication and request protection, while Spring Data JPA handles database operations.

### Cloud Deployment Architecture

```text
User's Web Browser
        |
        | HTTPS
        v
Render Web Service
        |
        |-- Docker Container
        |     |
        |     |-- React Production Build
        |     |
        |     |-- Spring Boot Application
        |     |
        |     |-- REST APIs and Spring Security
        |
        | JDBC / TLS
        v
TiDB Cloud Database
```

The React frontend is built and packaged with the Spring Boot application using Docker. Both the frontend and backend are served through a single Render web service.

The deployed frontend communicates with the backend using relative API paths, allowing both components to operate under the same domain.

TiDB Cloud provides persistent database storage independently of the application container.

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
|-- Dockerfile
|-- .dockerignore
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

Docker is required only when running or deploying the containerized application.

### 1. Clone the Repository

```bash
git clone https://github.com/MuskanSakharkar/WorkSphere.git
cd WorkSphere
```

### 2. Configure the Database

Open MySQL Workbench or the MySQL command-line client and execute:

```sql
CREATE DATABASE IF NOT EXISTS worksphere_db;
```

The application automatically creates the required database tables through Hibernate schema management.

The database configuration is available in:

```text
backend/src/main/resources/application.properties
```

Database connection settings are supplied through environment variables, allowing the same application to support local and cloud environments.

### 3. Start the Backend

Open a terminal in the backend directory:

```powershell
cd backend
```

Configure the local environment variables using PowerShell:

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/worksphere_db"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = Read-Host "Enter MySQL password" -MaskInput
$env:PORT = "8181"
$env:COOKIE_SECURE = "false"
$env:FRONTEND_URL = "http://localhost:5173"
```

Replace the database username if your MySQL configuration uses a different account.

Start the Spring Boot application:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend runs at:

```text
http://localhost:8181
```

Alternatively, the backend can be started using Spring Tool Suite by configuring the required environment variables in the application run configuration.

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

Keep both the backend and frontend running while using the application locally.

## Cloud Deployment

WorkSphere is deployed using Render and TiDB Cloud.

| Component | Configuration |
|---|---|
| Hosting Platform | Render |
| Service Type | Web Service |
| Runtime | Docker |
| Deployment Branch | main |
| Cloud Database | TiDB Cloud |
| Database Compatibility | MySQL |
| Communication | HTTPS and REST APIs |
| Database Connection | JDBC with TLS |

The Dockerfile builds the React frontend, packages the frontend assets with the Spring Boot backend and prepares the application for deployment.

### Deployment Process

1. Create a MySQL-compatible database instance in TiDB Cloud.
2. Create the `worksphere_db` database.
3. Configure authorized network access for the application.
4. Connect the GitHub repository to a Render Web Service.
5. Select Docker as the runtime.
6. Configure the required environment variables.
7. Deploy the application.
8. Verify database connectivity, registration and login.

### Production Environment Variables

| Variable | Purpose |
|---|---|
| DB_URL | JDBC connection URL for the cloud database |
| DB_USERNAME | Cloud database username |
| DB_PASSWORD | Cloud database password |
| COOKIE_SECURE | Enables secure session cookies over HTTPS |
| SHOW_SQL | Controls Hibernate SQL logging |
| FRONTEND_URL | Allowed frontend origin |
| PORT | Application port supplied by the hosting platform |

Example production configuration:

```text
DB_URL=jdbc:mysql://YOUR_TIDB_HOST:4000/worksphere_db?sslMode=VERIFY_IDENTITY
DB_USERNAME=YOUR_TIDB_USERNAME
DB_PASSWORD=YOUR_TIDB_PASSWORD
COOKIE_SECURE=true
SHOW_SQL=false
FRONTEND_URL=https://worksphere-bpee.onrender.com
```

The values shown above are placeholders. Actual database credentials are configured privately through Render's environment settings and are not included in the repository.

Render supplies the application port through its hosting environment.

### Deployment Notes

- The frontend and backend are served from the same domain.
- HTTPS is provided by Render.
- Database communication uses a TLS-enabled JDBC connection.
- Local and cloud databases are independent.
- Cloud database records persist across normal application redeployments.
- The free hosting tier may introduce cold-start delays after inactivity.
- Hosting and database usage remain subject to the providers' free-tier limits.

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
- Invalid employee records are reported without preventing other valid records from being imported, subject to file-level validation.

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

Run from the frontend directory:

```bash
npm run lint
```

### Frontend Production Build

```bash
npm run build
```

### Backend Build

Run from the backend directory:

```powershell
.\mvnw.cmd clean package "-DskipTests"
```

### Backend Automated Tests

```powershell
.\mvnw.cmd test
```

The database must be available and the required database environment variables must be configured before running backend tests that require database access.

### Functional Testing

The application was manually tested in the local development environment for:

- Registration, login and logout
- Protected routes and session handling
- Employee CRUD operations
- Search, filtering and pagination
- CSV and Excel import
- Duplicate and invalid record handling
- PDF, Excel and CSV export
- Dashboard updates
- Responsive layouts using browser device emulation

Frontend linting and frontend and backend builds were completed successfully during development.

### Cloud Deployment Verification

The deployed application was verified for:

- Successful Docker deployment on Render
- HTTPS application access
- TiDB Cloud database connectivity
- Database table initialization
- New user registration
- User login and dashboard access

Additional production-level functional, performance and cross-browser testing remains an area for further improvement.

## Security Considerations

- User passwords are hashed using BCrypt.
- Authentication is managed through Spring Security sessions.
- CSRF protection is enabled for state-changing requests.
- Employee APIs require authentication.
- Database credentials are supplied through environment variables.
- The deployed application uses HTTPS.
- Secure session cookies are enabled in the cloud environment.
- Cloud database communication uses TLS.
- Employee data is validated before database operations.
- Sensitive local configuration and generated files are excluded from version control.

## Current Scope and Future Enhancements

WorkSphere is a functional academic full-stack project available for both local development and online demonstration.

All authenticated users currently access a shared employee directory. The deployed application is intended for demonstration purposes and should not be used to store real or confidential employee information.

An enterprise-ready implementation would require additional authorization controls, restricted registration, stronger operational safeguards and more comprehensive testing.

Potential future enhancements include:

- Role-based access control
- Restricted registration and administrator-managed accounts
- Employee profile photographs
- Attendance and leave management
- Advanced workforce analytics
- Audit logs
- Server-side pagination
- Automated CI/CD quality checks
- Performance optimization
- Additional automated and cross-browser testing

## Developer

**Muskan Sahkarkar**

B.Sc. Information Technology

Developed as part of the ExcelR Full Stack Development Training Program.

## Acknowledgements

Special thanks to ExcelR and trainer Harish Sir for the guidance and learning provided throughout the Full Stack Development Training Program.

WorkSphere was developed to apply the concepts learned during the training through an independently designed, developed and deployed employee management application.
