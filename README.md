# TeamFlow – Employee Leave & Workforce Management System

TeamFlow is a full-stack employee leave and workforce management application designed to simplify leave requests, approval workflows, leave balance tracking, and employee management.

## Features

### Authentication & Authorization
- User registration and login
- JWT-based authentication
- Access and refresh token management
- Role-based access control
- Multi-tenant organization support

### Employee Management
- Employee directory
- Employee profile management
- Department management
- Role-based access

### Leave Management
- Configurable leave policies (annual allowance, paid/unpaid, carry-forward limits, max consecutive days, minimum notice, attachment requirements, and active/inactive status)
- Apply for leave
- Support for Casual, Sick, Earned, and Unpaid leave
- Leave balance tracking and manual balance adjustments with history
- Leave overlap validation
- Leave cancellation
- Leave approval and rejection workflows

### Calendar & Holidays
- Team leave calendar
- Holiday management
- Leave visibility based on user roles

### Notifications & Emails
- In-app notifications
- Unread notification tracking
- Email notifications for leave applications, approvals, rejections, and cancellations
- Background email processing using BullMQ

### Dashboards & Reporting
- Employee dashboard
- Leave information and status tracking
- Role-based dashboard capabilities

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- TanStack Query
- Axios
- React Day Picker
- Lucide React

### Backend
- NestJS
- TypeScript
- MongoDB
- Mongoose
- JWT Authentication
- Passport
- BullMQ
- Redis
- Nodemailer
- Swagger

## Project Structure

```text
TeamFlow/
├── teamflow-frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── teamflow-backend/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md
```

## Prerequisites

Make sure you have the following installed:

- Node.js (LTS)
- npm
- MongoDB Atlas account or local MongoDB
- Redis server
- Git

## Getting Started

Clone the repository:

```bash
git clone https://github.com/karthik-A-22/teamflow.git
cd teamflow
```

### Backend Setup

```bash
cd teamflow-backend
npm install
```

Create a `.env` file using the environment variables documented in the backend configuration or `.env.example`.

Start the backend development server:

```bash
npm run start:dev
```

### Frontend Setup

Open another terminal:

```bash
cd teamflow-frontend
npm install
```

Create the frontend environment file using the appropriate API URL configuration.

Start the frontend development server:

```bash
npm run dev
```

## API Documentation

Once the backend is running, access the Swagger API documentation at:

```text
http://localhost:3000/api/docs
```

Check the backend configuration if your application uses a different port or Swagger path.

## Security

- Environment variables and credentials are excluded from version control.
- Authentication uses JWT tokens.
- Role-based authorization protects restricted resources.
- Organization-level data isolation is implemented.

## Project Status

Under active development. Additional features, testing, and UI improvements are ongoing.

## Author

Karthik A

