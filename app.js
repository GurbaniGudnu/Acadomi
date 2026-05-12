const express = require('express');
const app = express();
const path = require('path');
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const bcrypt = require("./node_modules/bcryptjs/umd");

const User = require("./models/user");
const Attendance = require("./models/attendance");
const Marks = require("./models/marks");
const Classroom = require("./models/classroom");
const Event = require("./models/Event");
const Notification = require("./models/notification");
const SystemLog = require("./models/SystemLog");
const Timetable = require("./models/Timetable");


// ------------------ DATABASE CONNECTION ------------------
mongoose.connect("mongodb://127.0.0.1:27017/acadomi")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));


// ------------------ APP SETUP ------------------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));


// ------------------ SESSION SETUP ------------------
// ------------------ SESSION SETUP ------------------
app.use(session({
    secret: "acadomi-secret",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: "mongodb://127.0.0.1:27017/acadomi",
        collectionName: "sessions"
    }),
    cookie: { maxAge: 1000 * 60 * 60 * 24 }
}));

// ✅ MOVE THIS HERE (VERY IMPORTANT)
app.use((req, res, next) => {
    res.locals.user = {
        id: req.session.userId || null,
        name: req.session.userName || null,
        role: req.session.role || null
    };
    next();
});

// ------------------ AUTH MIDDLEWARE ------------------
function isAuth(req, res, next) {
    if (req.session.userId) return next();
    res.redirect("/login");
}


// ------------------ ROUTES ------------------

// Default route
app.get("/home", (req, res) => {
  res.sendFile(
    path.join(__dirname, "public", "home.html")
  );
});


// app.get('/home', (req, res) => {
//     res.redirect('/home');
// });


// ------------------ SIGNUP ------------------
app.get("/signup", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "signup.html"));
});


app.post('/signup', async (req, res) => {
    const { name, email, password, role, semester, department, gpa } = req.body;

    // FIX: Check email instead of name
    const existing = await User.findOne({ email });
    if (existing) return res.send("User already exists!");

    const hashed = await bcrypt.hash(password, 10);

    const userData = {
        name,
        email,
        password: hashed,
        role
    };

    if (role === "student") {
        userData.semester = semester || "Semester 1";
        userData.department = department || "Computer Science";
        userData.gpa = gpa || 0;
    }

    await User.create(userData);
    await SystemLog.create({
    title: `New ${role} registered: ${name}`,
    userEmail: name
    });
    res.redirect("/login");
});



// ------------------ LOGIN ------------------
// app.get('/login', (req, res) => {
//     res.render("login");
// });
app.get('/login', (req, res) => {
    if (req.session.userId) {
        if (req.session.role === "student") return res.redirect("/student");
        if (req.session.role === "teacher") return res.redirect("/teacher");
        if (req.session.role === "admin") return res.redirect("/admin");
    }

    res.sendFile(
        path.join(__dirname, "public", "login.html")
    );
});



app.post('/login', async (req, res) => {
    const { name, password } = req.body;

    const user = await User.findOne({ name });
    if (!user) return res.send("User Not Found");

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.send("Incorrect Password");

    req.session.userId = user._id;
    req.session.userName = user.name;
    req.session.role = user.role;

    // ✅ FORCE SAVE SESSION
    req.session.save(() => {
        if (user.role === "student") return res.redirect("/student");
        if (user.role === "teacher") return res.redirect("/teacher");
        if (user.role === "admin") return res.redirect("/admin");
    });
});


app.get("/api/current-user", (req, res) => {
    if (!req.session.userId) {
        return res.json(null);
    }

    res.json({
        id: req.session.userId,
        name: req.session.userName,
        role: req.session.role
    });
});



// ------------------ LOGOUT ------------------
app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect("/home");
    });
});

// ------------------ STUDENT PAGE ------------------
// app.get('/student', isAuth, async (req, res) => {
//     const user = await User.findById(req.session.userId);

//     // Attendance Stats
//     const studentId = user._id;
//     const total = await Attendance.countDocuments({ studentId });
//     const present = await Attendance.countDocuments({ studentId, status: "Present" });
//     const absent = total - present;
//     const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

//     const showWarning = percentage < 75;

//     const classesNeeded = showWarning
//         ? Math.ceil((0.75 * total - present) / 0.25)
//         : 0;

//     // Marks
//     const marks = await Marks.find({ studentId });

//     const scores = marks.map(m => m.score);
//     const highest = scores.length ? Math.max(...scores) : 0;
//     const lowest = scores.length ? Math.min(...scores) : 0;
//     const average = scores.length
//         ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)
//         : 0;

//     // ⬅️⬅️ THIS WAS MISSING!
//     const classrooms = await Classroom.find({ students: user._id });

//     // Classroom Events
//     const classroom = await Classroom.findOne({ students: user._id });
//     let events = [];

//     if (classroom) {
//         events = await Event.find({
//             classroomId: classroom._id
//         }).sort({ date: 1 });
//     }

//     /* ======================================================
//        AUTO-NOTIFICATIONS START
//        ====================================================== */

//     // Attendance Warning
//     // ===================== ATTENDANCE NOTIFICATION =====================
// let existingWarning = await Notification.findOne({
//     userId: user._id,
//     type: "attendance-warning"
// });

// let lastPercentage = existingWarning ? existingWarning.lastPercentage : null;

// // CASE 1: percentage < 75 → must warn
// if (percentage < 75) {

//     // Case: notification does NOT exist → create
//     if (!existingWarning) {
//         existingWarning = await Notification.create({
//             userId: user._id,
//             type: "attendance-warning",
//             title: "Low Attendance Warning",
//             message: `Your attendance is ${percentage}%. Maintain minimum 75%!`,
//             icon: "warning",
//             lastPercentage: percentage   // 🔥 store percentage
//         });
//     }

//     // Case: exists BUT percentage changed → update
//     else if (lastPercentage !== percentage) {
//         await Notification.updateOne(
//             { _id: existingWarning._id },
//             {
//                 message: `Your attendance is ${percentage}%. Maintain minimum 75%!`,
//                 lastPercentage: percentage
//             }
//         );
//     }
// }

// // CASE 2: percentage >= 75 → remove warning
// else {
//     if (existingWarning) {
//         await Notification.deleteOne({ _id: existingWarning._id });
//     }
// }

//     // Event Reminder
//     const today = new Date();

//     for (let e of events) {
//         const eventDate = new Date(e.date);
//         const diff = Math.ceil((eventDate - today) / (1000 * 60 * 60 * 24));

//         if (diff === 2) {
//             const existingEventNote = await Notification.findOne({
//                 userId: user._id,
//                 type: "event-reminder",
//                 eventId: e._id
//             });

//             if (!existingEventNote) {
//     await Notification.create({
//         userId: user._id,
//         type: "event-reminder",
//         eventId: e._id,

//         // DYNAMIC TITLE
//         title: e.title,

//         // DYNAMIC MESSAGE
//         message: `${e.title} is scheduled on ${e.date.toISOString().split("T")[0]}`,

//         icon: "calendar"
//     });
// }

//         }
//     }

//     /* ======================================================
//        AUTO-NOTIFICATIONS END
//        ====================================================== */

//     const notifications = await Notification.find({
//         userId: req.session.userId
//     }).sort({ createdAt: -1 });

//     // ================= TODAY'S TIMETABLE =================
// const daysMap = {
//     0: "Sunday",
//     1: "Monday",
//     2: "Tuesday",
//     3: "Wednesday",
//     4: "Thursday",
//     5: "Friday",
//     6: "Saturday"
// };

// const todayDay = daysMap[new Date().getDay()];

// // student class & division
// const studentClass = user.semester?.includes("FY") ? "FY"
//     : user.semester?.includes("SY") ? "SY"
//     : "TY";

// const studentDivision = user.division || "A"; // default A

// const todaysClasses = await Timetable.find({
//     className: studentClass,
//     division: studentDivision,
//     day: todayDay
// }).sort({ timeSlot: 1 });


//     res.render("student", {
//         user,
//         present,
//         absent,
//         total,
//         percentage,
//         classesNeeded,
//         marks,
//         highest,
//         lowest,
//         average,

//         // ⬅️⬅️ FIXED — NOW SENDING IT
//         classrooms,

//         events,
//         notifications,
//         todaysClasses,
//     todayDay
//     });
// });
app.get("/student", isAuth, (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "student.html")
    );
});
app.get("/api/student/dashboard", isAuth, async (req, res) => {

    const user = await User.findById(req.session.userId);

    const total = await Attendance.countDocuments({ studentId: user._id });
    const present = await Attendance.countDocuments({ studentId: user._id, status: "Present" });
    const absent = total - present;
    const percentage = total ? Math.round((present / total) * 100) : 0;

    const classesNeeded = percentage < 75
        ? Math.ceil((0.75 * total - present) / 0.25)
        : 0;

    const marks = await Marks.find({ studentId: user._id });
    const scores = marks.map(m => m.score);
    const highest = scores.length ? Math.max(...scores) : 0;
    const lowest = scores.length ? Math.min(...scores) : 0;
    const average = scores.length
        ? (scores.reduce((a,b)=>a+b,0) / scores.length).toFixed(1)
        : 0;

    const classrooms = await Classroom.find({ students: user._id });

    const events = await Event.find({
        classroomId: { $in: classrooms.map(c => c._id) }
    });

    const notifications = await Notification.find({
        userId: user._id
    }).sort({ createdAt: -1 });
res.json({
    name: user.name || "Student",
    semester: user.semester || "Semester",
    department: user.department || "Department",


        present,
        absent,
        total,
        percentage,
        classesNeeded,

        marks,
        highest,
        lowest,
        average,

        classrooms,
        events,
        notifications
    });
});

app.get("/api/students", async (req, res) => {
    const students = await User.find({ role: "student" });
    res.json(students);
});


app.get("/api/classroom/:id", async (req,res)=>{
  res.json(await Classroom.findById(req.params.id));
});

app.post("/api/classroom/:id/students", async (req, res) => {
  const { studentIds } = req.body;

  await Classroom.findByIdAndUpdate(req.params.id, {
    $addToSet: { students: { $each: studentIds } }
  });

  res.json({ success: true });

  await SystemLog.create({
  title: `Students added to classroom`,
  userEmail: res.locals.user.name
});
});



// ------------------ TEACHER PAGES ------------------
app.get("/teacher", isAuth, (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "teacher.html")
    );
});

app.get("/api/teacher/dashboard", isAuth, async (req, res) => {

    const teacher = await User.findById(req.session.userId);

    const classrooms = await Classroom
        .find({ teacherId: req.session.userId })
        .populate("students");

    // 🔹 All unique student IDs under this teacher
    const allStudents = classrooms.flatMap(c =>
        c.students.map(s => s._id.toString())
    );

    const uniqueStudents = [...new Set(allStudents)];

    // 🔹 TODAY DATE RANGE FIX
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    // 🔹 Count Present Today
    const presentToday = await Attendance.countDocuments({
        date: { $gte: today, $lt: tomorrow },
        studentId: { $in: uniqueStudents },
        status: "Present"
    });

    // 🔹 Count Absent Today
    const absentToday = await Attendance.countDocuments({
        date: { $gte: today, $lt: tomorrow },
        studentId: { $in: uniqueStudents },
        status: "Absent"
    });

    const totalToday = presentToday + absentToday;

    const todayRate = totalToday > 0
        ? Math.round((presentToday / totalToday) * 100)
        : 0;

    // 🔹 Classes Need Attention (<75%)
    const classesNeedAttention = todayRate < 75 && totalToday > 0 ? 1 : 0;

    // 🔹 Events
    const events = await Event.find({
        classroomId: { $in: classrooms.map(c => c._id) }
    });

    // 🔹 Marks Summary
    const marks = await Marks.find({
    studentId: { $in: uniqueStudents },
    teacherId: req.session.userId   // 🔥 FILTER HERE
});


    const subjectSummary = {};

    marks.forEach(m => {
        if (!subjectSummary[m.subject]) {
            subjectSummary[m.subject] = { total: 0, count: 0 };
        }
        subjectSummary[m.subject].total += m.score;
        subjectSummary[m.subject].count += 1;
    });

    const marksSummary = Object.keys(subjectSummary).map(sub => ({
        subject: sub,
        avg: Math.round(
            subjectSummary[sub].total / subjectSummary[sub].count
        )
    }));

    res.json({
        name: teacher.name,
        classrooms,
        todayRate,
        absentToday,
        classesNeedAttention,
        events,
        marksSummary
    });
});




// Take attendance
app.post("/api/teacher/attendance", isAuth, async (req, res) => {

    const { classroomId, date, status } = req.body;

    const classroom = await Classroom.findById(classroomId)
        .populate("students");

    const attendanceDate = new Date(date);
    attendanceDate.setHours(0,0,0,0);

    for (let student of classroom.students) {

        const marked = status.includes(student._id.toString())
            ? "Present"
            : "Absent";

        await Attendance.create({
    studentId: student._id,
    teacherId: req.session.userId,   // 🔥 ADD THIS
    status: marked,
    date: attendanceDate
});

    }

    await SystemLog.create({
  title: `Attendance marked`,
  userEmail: res.locals.user.name
});

    res.json({ success: true });
});



// app.get("/teacher/classroom/:id/students", isAuth, async (req, res) => {
//     const classroom = await Classroom.findById(req.params.id);
//     const students = await User.find({ role: "student" });

//     res.render("enrollStudents", { classroom, students });
// });

// app.post("/teacher/classroom/:id/students", isAuth, async (req, res) => {
//     const classroom = await Classroom.findById(req.params.id);

//     const ids = Array.isArray(req.body.studentIds)
//         ? req.body.studentIds
//         : [req.body.studentIds];

//     classroom.students = ids; // overwrite OR push
//     await classroom.save();

//     res.redirect("/teacher"); // ✅ dashboard
// });




// Upload marks

// app.get('/teacher/marks', isAuth, async (req, res) => {
//     if (req.session.role !== "teacher") {
//         return res.redirect("/home");
//     }

//     const students = await User.find({ role: "student" });
//     const marks = await Marks.find();

//     res.render("report", { 
//         students,
//         marks,
//         userRole: req.session.role
//     });
// });

// app.post('/teacher/marks', isAuth, async (req, res) => {
//     const { studentId, subject, score } = req.body;

//     await Marks.create({ studentId, subject, score });

//     res.redirect('/teacher/marks'); // redirect back to report page
// });


// app.get("/teacher/classroom", isAuth, async (req, res) => {
//     if (req.session.role !== "teacher") {
//         return res.redirect("/home");
//     }

//     const classrooms = await Classroom
//         .find({ teacherId: req.session.userId })
//         .populate("students", "name email");

//     const students = await User.find({ role: "student" });

//     res.render("classroom", {
//         classrooms,
//         students
//     });
    
// });

app.post("/teacher/classroom", isAuth, async (req, res) => {
    const { subject, category, strength } = req.body; // 👈 FIX

    await Classroom.create({
        teacherId: req.session.userId,
        subject,
        category,          // 👈 ab defined hai
        strength,
        students: []
    });

    await SystemLog.create({
  title: `Classroom created: ${subject}`,
  userEmail: res.locals.user.name
});

    res.redirect("/teacher");
});



// Short URL → redirect to teacher event page
app.get("/createEvent", isAuth, (req, res) => {
    res.redirect("/teacher/event/create");
});

// Show create event form
app.get("/teacher/event/create", isAuth, (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "createEvent.html")
    );
});

app.get("/student/events", isAuth, async (req, res) => {
  const studentId = req.session.userId;

  // 1️⃣ Find classrooms where student is enrolled
  const classrooms = await Classroom.find({
    students: studentId
  }).select("_id");

  const classroomIds = classrooms.map(c => c._id);

  // 2️⃣ Find events of those classrooms
  const events = await Event.find({
    classroomId: { $in: classroomIds }
  }).sort({ date: 1 });

  res.json(events); // frontend se fetch karna
});


app.get("/api/teacher/classrooms", isAuth, async (req, res) => {
    const classrooms = await Classroom.find({
        teacherId: req.session.userId
    });

    res.json(classrooms);
});


// Save event
app.post("/teacher/event/create", isAuth, async (req, res) => {
    const { classroomId, title, type, date, startTime, endTime, location } = req.body;

    const newEvent = await Event.create({
        classroomId,
        title,
        type,
        date,
        startTime,
        endTime,
        location
    });

    const classroom = await Classroom.findById(classroomId);

    for (let studentId of classroom.students) {
        await Notification.create({
            userId: studentId,
            type: "event-created",
            eventId: newEvent._id,
            title,
            message: `${title} is scheduled on ${date}`,
            icon: "calendar"
        });
    }

    await SystemLog.create({
        title: `Event created: ${title}`,
        userEmail: res.locals.user.name
    });

    res.redirect("/teacher");
});



// app.get("/student/dashboard", isAuth, async (req, res) => {
//     const notifications = await Notification.find({
//         userId: req.session.userId
//     }).sort({ createdAt: -1 });

//     res.render("studentDashboard", { notifications });
// });




// ------------------ ADMIN PAGE ------------------
// app.get('/admin', isAuth, async (req, res) => {
//     const user = await User.findById(req.session.userId);
//     res.render("admin", { user });
// });

// ------------------ ADMIN PAGE ------------------
// app.get("/admin", isAuth, async (req, res) => {

//     // ================= BASIC COUNTS =================
//     const totalStudents = await User.countDocuments({ role: "student" });
//     const totalTeachers = await User.countDocuments({ role: "teacher" });
//     const activeClassrooms = await Classroom.countDocuments();

//     // ================= ATTENDANCE ALERTS =================
//     const students = await User.find({ role: "student" });

//     let attendanceAlerts = 0;

//     for (let student of students) {
//         const total = await Attendance.countDocuments({
//             studentId: student._id
//         });

//         const present = await Attendance.countDocuments({
//             studentId: student._id,
//             status: "Present"
//         });

//         const percentage = total > 0 ? (present / total) * 100 : 100;

//         if (percentage < 75) {
//             attendanceAlerts++;
//         }
//     }

//     // ================= SYSTEM LOGS =================
//     const logs = await SystemLog.find()
//         .sort({ createdAt: -1 })
//         .limit(5);

//     // ================= RENDER =================
//     res.render("admin", {
//         user: res.locals.user,
//         totalStudents,
//         totalTeachers,
//         activeClassrooms,
//         attendanceAlerts,
//         logs
//     });
// });
app.get("/admin", isAuth, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "admin.html"));
});

app.get("/api/admin/dashboard", isAuth, async (req, res) => {

    const totalStudents = await User.countDocuments({ role: "student" });
    const totalTeachers = await User.countDocuments({ role: "teacher" });
    const activeClassrooms = await Classroom.countDocuments();

    const students = await User.find({ role: "student" });
    let attendanceAlerts = 0;

    for (let student of students) {
        const total = await Attendance.countDocuments({ studentId: student._id });
        const present = await Attendance.countDocuments({ studentId: student._id, status: "Present" });
        const percentage = total ? (present / total) * 100 : 100;
        if (percentage < 75) attendanceAlerts++;
    }

    const logs = await SystemLog.find().sort({ createdAt: -1 }).limit(5);

    res.json({
        user: res.locals.user,
        totalStudents,
        totalTeachers,
        activeClassrooms,
        attendanceAlerts,
        logs
    });
});


// ================= ADMIN REPORT PAGE =================
// app.get("/admin/report", isAuth, async (req, res) => {

//     const totalStudents = await User.countDocuments({ role: "student" });
//     const totalTeachers = await User.countDocuments({ role: "teacher" });
//     const totalClassrooms = await Classroom.countDocuments();

//     // 🔥 EXACT SAME DATE AS ATTENDANCE SAVE
//     const today = new Date();
//     today.setHours(0,0,0,0);

//     const presentCount = await Attendance.countDocuments({
//         status: "Present",
//         date: today
//     });

//     const absentCount = await Attendance.countDocuments({
//         status: "Absent",
//         date: today
//     });

//     res.render("adminReport", {
//         totalStudents,
//         totalTeachers,
//         totalClassrooms,
//         presentCount,
//         absentCount
//     });
// });
app.get("/admin/report", isAuth, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "adminReport.html"));
});
// ================= ADMIN REPORT API =================
app.get("/api/admin/report", isAuth, async (req, res) => {

    const totalStudents = await User.countDocuments({ role: "student" });
    const totalTeachers = await User.countDocuments({ role: "teacher" });
    const totalClassrooms = await Classroom.countDocuments();

    // 🔥 Today attendance (same logic you used earlier)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const presentCount = await Attendance.countDocuments({
        status: "Present",
        date: { $gte: today, $lt: tomorrow }
    });

    const absentCount = await Attendance.countDocuments({
        status: "Absent",
        date: { $gte: today, $lt: tomorrow }
    });

    res.json({
        totalStudents,
        totalTeachers,
        totalClassrooms,
        presentCount,
        absentCount
    });
});



//  ------------------ Attendance page ------------------
// app.get('/attendance', isAuth, async (req, res) => {
//     // If teacher: show teacher's classrooms; otherwise show all classrooms
//     let classrooms = [];
//     if (req.session.role === "teacher") {
//         classrooms = await Classroom.find({ teacherId: req.session.userId }).populate('students');
//     } else {
//         classrooms = await Classroom.find({}).populate('students');
//     }

//     // choose default classroom & students (first one)
//     const defaultClassroom = classrooms.length ? classrooms[0] : null;
//     const initialStudents = defaultClassroom ? defaultClassroom.students : [];

//     res.render('attendance', {
//         classrooms,
//         initialStudents,
//         user: await User.findById(req.session.userId) // keep user for header if needed
//     });
// });

// app.get("/teacher/attendance", isAuth, async (req, res) => {
//     const teacher = await User.findById(req.session.userId);

//     const classrooms = await Classroom.find({ teacherId: teacher._id });

//     let students = [];

//     if (classrooms.length > 0) {
//         students = await User.find({ 
//             _id: { $in: classrooms[0].students }
//         });
//     }

//     const todayDate = new Date().toISOString().split("T")[0];

//     res.render("attendance", { classrooms, students, todayDate });
// });

// app.post("/teacher/attendance", isAuth, async (req, res) => {
//     const { classroomId, date, status } = req.body;

//     const students = await Classroom.findById(classroomId).populate("students");

//     const today = new Date(date).setHours(0,0,0,0);

//     for (let s of students.students) {
//         const marked = status[s._id] ? "Present" : "Absent";

//         await Attendance.create({
//             studentId: s._id,
//             status: marked,
//             date: today
//         });
//     }

//     res.redirect("/teacher");
// });

app.get("/teacher/attendance", isAuth, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "attendance.html"));
});

app.get("/api/teacher/attendance-data", isAuth, async (req, res) => {

    const classrooms = await Classroom.find({
        teacherId: req.session.userId
    }).populate("students");

    res.json({
        classrooms,
        todayDate: new Date().toISOString().split("T")[0]
    });
});



app.use((req, res, next) => {
    res.locals.user = {
        id: req.session.userId,
        name: req.session.userName,
        role: req.session.role
    };
    next();
});

// GET /report → teacher uploads OR student views marks
app.get('/report', isAuth, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "report.html"));
});

app.get("/api/report", isAuth, async (req, res) => {

    if (req.session.role === "teacher") {
        const students = await User.find({ role: "student" });
        return res.json({ students, role: "teacher" });
    }

    if (req.session.role === "student") {
        const marks = await Marks.find({
            studentId: req.session.userId
        });
        return res.json({ marks, role: "student" });
    }

});





// // POST /report → teacher uploads marks
// POST /report → teacher uploads marks
app.post('/report', isAuth, async (req, res) => {
    if (req.session.role !== "teacher") {
        return res.status(403).send("Access denied");
    }

    const { studentId, subject, score } = req.body;

    // ✅ Prevent duplicate marks
    const existing = await Marks.findOne({
        studentId,
        subject,
        teacherId: req.session.userId
    });

    if (!existing) {
        await Marks.create({
            studentId,
            teacherId: req.session.userId,
            subject,
            score
        });
    }

    // ❌ NO SystemLog here

    res.redirect('/teacher');
});


// Upload marks API
app.post("/api/marks", isAuth, async (req, res) => {

    if (req.session.role !== "teacher") {
        return res.status(403).json({ message: "Access denied" });
    }

    const { studentId, subject, score } = req.body;

    // ✅ Prevent duplicate marks
    const existing = await Marks.findOne({
        studentId,
        subject,
        teacherId: req.session.userId
    });

    if (existing) {
        return res.json({ message: "Already uploaded" });
    }

    await Marks.create({
        studentId,
        teacherId: req.session.userId,
        subject,
        score
    });

    // ✅ ONLY HERE log will be created
    await SystemLog.create({
        title: `Marks uploaded for ${subject}`,
        userEmail: res.locals.user.name
    });

    res.json({ success: true });
});



app.get("/timetable", isAuth, async (req, res) => {

    const selectedClass = req.query.class || "SY";
    const selectedDivision = req.query.division || "A";

    const timeSlots = [
        "8:00 - 9:00",
        "9:00 - 10:00",
        "10:00 - 11:00",
        "11:00 - 12:00",
        "12:00 - 1:00"
    ];

    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

    const records = await Timetable.find({
        className: selectedClass,
        division: selectedDivision
    });

    // Convert DB data → grid format
    const timetableData = {};

    days.forEach(day => {
        timetableData[day] = timeSlots.map(time => {
            return records.find(r => r.day === day && r.timeSlot === time) || null;
        });
    });

    res.sendFile(
    path.join(__dirname, "public", "timetable.html")
);

});

app.get("/student/timetable", isAuth, (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "timetable.html")
    );
});
app.get("/api/student/timetable", isAuth, async (req, res) => {
    const classrooms = await Classroom.find({
        students: req.session.userId
    });

    const records = await Timetable.find({
        classroomId: { $in: classrooms.map(c => c._id) }
    });

    res.json(records);
});

app.get("/teacher/timetable/add", isAuth, (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "addTimetable.html")
    );
});
app.post("/teacher/timetable/add", isAuth, async (req, res) => {
    const { classroomId, day, timeSlot, subject, room } = req.body;

    await Timetable.create({
        classroomId: classroomId,
        teacher: req.session.userId,
        day,
        timeSlot,
        subject,
        room
    });

    res.redirect("/teacher");
});

app.get("/api/teacher/classrooms", isAuth, async (req, res) => {
    const classrooms = await Classroom.find({
        teacherId: req.session.userId
    });

    res.json(classrooms);
});


// app.get("/teacher/timetable/add", isAuth, async (req, res) => {
//     const classrooms = await Classroom.find({
//         teacherId: req.session.userId
//     });

//     res.render("addTimetable", { classrooms });
// });


app.post("/api/teacher/timetable/add", isAuth, async (req, res) => {

    if (req.session.role !== "teacher") {
        return res.status(403).json({ message: "Access denied" });
    }

    const { classroomId, day, timeSlot, subject, room } = req.body;

    await Timetable.create({
        classroomId,
        day,
        timeSlot,
        subject,
        room,
        teacher: req.session.userName
    });

    res.json({ success: true });
});

app.get("/api/teacher/timetable", isAuth, async (req, res) => {

    const classrooms = await Classroom.find({
        teacherId: req.session.userId
    });

    const records = await Timetable.find({
        classroomId: { $in: classrooms.map(c => c._id) }
    });

    res.json(records);
});





// app.get('/teacher/upload-marks', isAuth, (req, res) => {
//     res.render('report'); // report.ejs
// });



// ------------------ OTHER STATIC PAGES ------------------

app.get('/classroom', isAuth, (req, res) =>{res.sendFile(path.join(__dirname, "public", "classroom.html"));
});
app.get("/about", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "about.html"));
});



// ------------------ START SERVER ------------------
app.listen(3000, () => console.log("Server running on port 3000"));
