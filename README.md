# noClash — AI-Powered Smart Invigilation Scheduling

## 📌 Overview

**noClash** is an AI-powered Smart Invigilation Scheduling System designed to automate and optimize exam invigilation management for schools, colleges, and universities.

The platform intelligently assigns faculty members to examination halls, detects scheduling conflicts, balances workloads, manages leave requests, and recommends suitable replacements using a rule-based AI engine.

Built using the **MERN Stack (MongoDB, Express.js, React.js, Node.js)**, noClash provides separate dashboards for administrators and faculty, making exam duty management efficient, transparent, and error-free.

---

# ✨ Features

## 👨‍💼 Admin

- Secure Login
- Dashboard with statistics
- Manage Faculty
- Create and Manage Exams
- Generate Invigilation Schedule
- AI Conflict Detection
- AI Replacement Suggestions
- View Faculty Workload
- Approve/Reject Leave Requests
- Notifications
- Reports and Analytics

---

## 👩‍🏫 Faculty

- Secure Login
- Personal Dashboard
- View Assigned Duties
- Apply for Leave
- Track Leave Status
- Receive Notifications
- Profile Management

---

## 🤖 AI Features

- Detect Double Bookings
- Detect Faculty Conflicts
- Detect Consecutive Exam Duties
- Balance Faculty Workload
- Recommend Replacement Faculty
- Generate Conflict-Free Schedule

---

# 🛠 Tech Stack

## Frontend

- React.js
- Vite
- React Router
- Axios
- Bootstrap 5
- Chart.js

## Backend

- Node.js
- Express.js
- JWT Authentication
- bcryptjs

## Database

- MongoDB
- Mongoose

---

# 📂 Project Structure

```text
noClash/
│
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── config/
│   ├── seed/
│   ├── app.js
│   └── package.json
│
├── README.md
└── .gitignore
```

---

# 🚀 Installation

## 1. Clone Repository

```bash
git clone https://github.com/Thaneesha251/NoClash-AI-Powered-Smart-Invigilation-Scheduling.git
```

Go inside the project

```bash
cd NoClash-AI-Powered-Smart-Invigilation-Scheduling
```

---

# 📦 Backend Setup

Move into server

```bash
cd server
```

Install dependencies

```bash
npm install
```

Create a `.env` file

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/noclash
JWT_SECRET=your_secret_key
```

Run backend

```bash
npm run dev
```

Backend runs on

```
http://localhost:5000
```

Health API

```
http://localhost:5000/api/health
```

---

# 💻 Frontend Setup

Open another terminal

```bash
cd client
```

Install packages

```bash
npm install
```

Run frontend

```bash
npm run dev
```

Frontend runs on

```
http://localhost:5173
```

---

# 🗄 Database

Start MongoDB before running the backend.

Default Database

```
noclash
```

---

# 🔐 Demo Credentials

## Admin

Email

```
admin@noclash.edu
```

Password

```
AdminPass123!
```

---

## Faculty 1

Email

```
faculty1@noclash.edu
```

Password

```
FacultyPass1!
```

---

## Faculty 2

Email

```
faculty2@noclash.edu
```

Password

```
FacultyPass2!
```

---

# 🔄 Workflow

1. Admin logs in.
2. Admin creates exams.
3. Faculty details are managed.
4. AI generates invigilation schedule.
5. Conflict detection engine verifies the schedule.
6. AI suggests replacements if conflicts exist.
7. Faculty view assigned duties.
8. Faculty apply for leave.
9. Admin approves or rejects leave requests.
10. Updated schedules are reflected automatically.

---

# 📊 Future Enhancements

- Email Notifications
- SMS Alerts
- Calendar Integration
- AI Predictive Scheduling
- PDF Schedule Export
- Excel Report Export
- Multi-Institution Support
- Mobile Application

---

# 👥 Team

**Project:** noClash — AI-Powered Smart Invigilation Scheduling

Developed using the MERN Stack for smart, conflict-free exam invigilation management.

---

# 📄 License

This project is developed for educational and hackathon purposes.