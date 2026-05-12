<h1 align="center">🎓 Acadomi</h1>

<p align="center">
  A Full-Stack Academic Management System for Students, Teachers, and Administrators
</p>

<p align="center">
  Built using Node.js, Express.js, MongoDB, HTML, CSS, and JavaScript
</p>

---

## 📌 Overview

Acadomi is a centralized academic management platform developed to streamline and digitize educational workflows within institutions.

The system provides dedicated modules for students, teachers, and administrators, enabling efficient management of attendance, classrooms, timetables, reports, notifications, and academic records through a single platform.

---

## ✨ Key Features

### 👨‍🎓 Student Module
- View attendance records
- Access academic reports
- Check timetable and updates
- Receive notifications

### 👨‍🏫 Teacher Module
- Manage student attendance
- Generate reports
- Handle classroom activities
- Monitor student performance

### 👨‍💼 Admin Module
- Manage users and classrooms
- Access analytics and reports
- Control overall system operations

---

## 🛠️ Technology Stack

| Category | Technologies |
|----------|--------------|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | bcryptjs, express-session |
| Session Storage | connect-mongo |

---

## 📂 Project Structure

```bash
Acadomi/
│
├── models/
├── public/
│   ├── images/
│   ├── javascripts/
│   └── stylesheets/
│
├── app.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/GurbaniGudnu/Acadomi.git
```

### 2️⃣ Navigate to Project Directory

```bash
cd Acadomi
```

### 3️⃣ Install Dependencies

```bash
npm install
```

### 4️⃣ Configure Environment Variables

Create a `.env` file in the root directory and add:

```env
MONGO_URI=your_mongodb_connection_string
SESSION_SECRET=your_secret_key
```

### 5️⃣ Start the Application

```bash
node app.js
```

---

## 🚀 Future Enhancements

- Real-time notifications
- Mobile responsive improvements
- Advanced analytics dashboard
- Cloud deployment
- Role-based authorization system

---

## 👨‍💻 Author

**Gurbani Gudnu**  
TYBScIT Final Year Project

---

## 📄 License

This project is developed for educational purposes.
