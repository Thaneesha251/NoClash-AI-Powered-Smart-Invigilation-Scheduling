# noClash — AI-Powered Smart Invigilation Scheduling

noClash is a modern, web-based platform that automates invigilation duty scheduling for schools, colleges, and universities. The system utilizes an intelligent rule-based AI decision engine to assign faculty members to exam halls, detect and resolve scheduling conflicts, and suggest optimized replacement candidates.

This repository contains the full-stack MERN application with a modular structure divided into `/server` (backend) and `/client` (frontend).

---

## Project Structure

```text
noClash/
├── client/          # React.js SPA (Vite, Bootstrap 5, Axios, React Router, Chart.js)
├── server/          # Node.js & Express API (Mongoose, JWT, bcryptjs)
└── README.md        # This configuration guide
```

---

## Getting Started

Follow these step-by-step instructions to get a copy of the project running on your local machine for development and testing.

### Prerequisites

You need the following installed on your computer:
1. **Node.js** (v18.0.0 or higher recommended) -> [Download Node.js](https://nodejs.org)
2. **MongoDB Community Server** (running locally on port `27017`) -> [Download MongoDB](https://www.mongodb.com/try/download/community)
   * *Alternatively, you can use a MongoDB Atlas cloud database instance.*

---

### Step 1: Clone or Open the Workspace

Ensure you are inside the root directory of the project:
```bash
cd "c:\Users\sreejaa\OneDrive\Desktop\invigilation project"
```

---

### Step 2: Setup the Backend Server

1. Navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install the backend dependencies:
   ```bash
   npm install
   ```
3. Set up your environment variables:
   * Copy the template `.env.example` file and name it `.env`:
     ```bash
     copy .env.example .env
     ```
   * Open the `.env` file and make sure the values are correct:
     * `PORT=5000` (The port where the backend API listens)
     * `MONGO_URI=mongodb://127.0.0.1:27017/noclash` (Your MongoDB connection link)
     * `JWT_SECRET=supersecretnoclashkey123!` (A secret string used to sign security tokens)

4. Start the backend server in development mode (runs with auto-reload using `nodemon`):
   ```bash
   npm run dev
   ```
   You should see:
   ```text
   Server is running on port 5000
   MongoDB successfully connected.
   ```
   You can verify it is working by opening `http://localhost:5000/api/health` in your browser.

---

### Step 3: Setup the Frontend Client

1. Open a new terminal window/tab and navigate to the `client` directory:
   ```bash
   cd client
   ```
2. Install the frontend dependencies (if not already completed):
   ```bash
   npm install
   ```
3. Start the React development server:
   ```bash
   npm run dev
   ```
4. Access the web application:
   * Open your browser and navigate to `http://localhost:5173` (or the port outputted in the command prompt).
   * The landing screen will display connection feedback showing whether it successfully connected to the backend.

---

## Verifying Server Integration

* If the backend server is running and connected to MongoDB, the web app's landing screen will display **"API Connected"** in green with live database health metrics.
* If the backend server is stopped, the landing screen will display a connection failure banner with error details.

---

## Seeded Demo Credentials

For testing role-based authentication and navigation flows, use the following credentials which are automatically seeded when the backend database starts:

### 1. Admin Account
* **Email**: `admin@noclash.edu`
* **Password**: `AdminPass123!`
* **Role**: Admin (Redirects to `/dashboard`)

### 2. Faculty Account 1
* **Email**: `faculty1@noclash.edu`
* **Password**: `FacultyPass1!`
* **Role**: Faculty (Redirects to `/my-duties`)

### 3. Faculty Account 2
* **Email**: `faculty2@noclash.edu`
* **Password**: `FacultyPass2!`
* **Role**: Faculty (Redirects to `/my-duties`)

