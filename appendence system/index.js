
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const db = new sqlite3.Database('./database.db', (err) => {
    if (err) {
        console.error('Database connection error:', err.message);
    } else {
        console.log('Database connected successfully!');
    }
});

// Create attendance table
db.run(`
    CREATE TABLE IF NOT EXISTS attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        status TEXT,
        date TEXT
    )
`, (err) => {
    if (err) {
        console.error('Attendance table creation error:', err.message);
    } else {
        console.log('Attendance table ready!');
    }
});

// Create employees table
db.run(`
    CREATE TABLE IF NOT EXISTS employees (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT,
        phone TEXT,
        position TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
`, (err) => {
    if (err) {
        console.error('Employees table creation error:', err.message);
    } else {
        console.log('Employees table ready!');
    }
});


// ==================================
// ATTENDANCE API
// ==================================

// Insert attendance

app.post('/attendance', (req, res) => {

    const { name, status, date } = req.body;

    // Check whether attendance already exists
    const checkSql = `
        SELECT id FROM attendance
        WHERE LOWER(TRIM(name)) = LOWER(TRIM(?))
        AND date = ?
    `;

    db.get(checkSql, [name, date], (err, row) => {

        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        // If attendance already exists
        if (row) {
            return res.status(409).json({
                message: 'Attendance already marked for this employee today!'
            });
        }

        // Insert new attendance
        const insertSql = `
            INSERT INTO attendance (name, status, date)
            VALUES (?, ?, ?)
        `;

        db.run(insertSql, [name.trim(), status, date], function(err) {

            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            res.status(201).json({
                id: this.lastID,
                message: 'Attendance marked!'
            });

        });
    });
});



// Get attendance records
app.get('/attendance', (req, res) => {

    const sql = 'SELECT * FROM attendance ORDER BY id DESC';

    db.all(sql, [], (err, rows) => {

        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        res.status(200).json(rows);

    });

});


// ==================================
// EMPLOYEE API
// ==================================

// 1. Get all employees
app.get('/employees', (req, res) => {

    const sql = 'SELECT * FROM employees ORDER BY id DESC';

    db.all(sql, [], (err, rows) => {

        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        res.status(200).json(rows);

    });

});


// 2. Add a new employee
app.post('/employees', (req, res) => {

    const { name, email, phone, position } = req.body;

    if (!name || !name.trim()) {
        return res.status(400).json({
            error: 'Employee name is required.'
        });
    }

    const sql = `
        INSERT INTO employees (name, email, phone, position)
        VALUES (?, ?, ?, ?)
    `;

    db.run(
        sql,
        [
            name.trim(),
            email || '',
            phone || '',
            position || ''
        ],
        function(err) {

            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            res.status(201).json({
                id: this.lastID,
                message: 'Employee added successfully!'
            });

        }
    );

});


// 3. Update employee details
app.put('/employees/:id', (req, res) => {

    const { id } = req.params;
    const { name, email, phone, position } = req.body;

    if (!name || !name.trim()) {
        return res.status(400).json({
            error: 'Employee name is required.'
        });
    }

    const sql = `
        UPDATE employees
        SET name = ?, email = ?, phone = ?, position = ?
        WHERE id = ?
    `;

    db.run(
        sql,
        [
            name.trim(),
            email || '',
            phone || '',
            position || '',
            id
        ],
        function(err) {

            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    error: 'Employee not found.'
                });
            }

            res.status(200).json({
                message: 'Employee updated successfully!'
            });

        }
    );

});


// 4. Delete an employee
app.delete('/employees/:id', (req, res) => {

    const { id } = req.params;

    const sql = 'DELETE FROM employees WHERE id = ?';

    db.run(sql, [id], function(err) {

        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        if (this.changes === 0) {
            return res.status(404).json({
                error: 'Employee not found.'
            });
        }

        res.status(200).json({
            message: 'Employee deleted successfully!'
        });

    });

});


// ==================================
// HOME ROUTE
// ==================================

app.get('/', (req, res) => {
    res.send('Attendance Server is running!');
});


// ==================================
// START SERVER
// ==================================

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});

