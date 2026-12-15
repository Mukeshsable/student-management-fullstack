
const express = require("express");
const mysql = require("mysql2/promise");

const app = express();

app.use(express.json());

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    allowPublicKeyRetrieval: true
});

// Health check API
app.get("/health", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.json({
            status: "OK",
            database: "Connected"
        });
    } catch (error) {
        console.error("Database health error:", error);

        res.status(503).json({
            status: "ERROR",
            database: "Unavailable"
        });
    }
});

// Get all students
app.get("/api/students", async (req, res) => {
    try {
        const [students] = await db.query(
            "SELECT * FROM students ORDER BY id DESC"
        );

        res.json(students);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Unable to fetch students"
        });
    }
});

// Add a student
app.post("/api/students", async (req, res) => {
    try {
        const { name, email, course } = req.body;

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof course !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !course.trim()
        ) {
            return res.status(400).json({
                message: "Name, email and course are required"
            });
        }

        const [result] = await db.query(
            "INSERT INTO students (name, email, course) VALUES (?, ?, ?)",
            [name.trim(), email.trim(), course.trim()]
        );

        res.status(201).json({
            message: "Student added successfully",
            id: result.insertId
        });
    } catch (error) {
        console.error(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "This email is already registered"
            });
        }

        res.status(500).json({
            message: "Unable to add student"
        });
    }
});

// Delete a student
app.delete("/api/students/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({
                message: "Invalid student ID"
            });
        }

        const [result] = await db.query(
            "DELETE FROM students WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({
            message: "Student deleted successfully"
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Unable to delete student"
        });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Backend running on port ${PORT}`);
});
