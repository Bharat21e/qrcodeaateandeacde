const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const crypto = require('crypto'); 
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.static('public'));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Create 'uploads' folder if it doesn't exist
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Multer configuration for file upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads'); // Save in 'uploads' folder
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, `${uniqueSuffix}-${file.originalname}`);
    }
});

const upload = multer({ storage: storage });

// MySQL Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '23a9g25', // Replace with your MySQL password
    database: 'employe',
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err.stack);
        return;
    }
    console.log('Connected to MySQL database.');
});


// API Endpoint to Save Data
app.post('/save', upload.single('file'), (req, res) => {
    const { name, email } = req.body;
    const filePath = req.file ? req.file.path : null;

    if (!name || !email || !filePath) {
        return res.json({ success: false, message: 'Invalid data or file missing' });
    }

    // Generate a unique code
    const uniqueCode = crypto.randomBytes(4).toString('hex');

    const query = 'INSERT INTO employe_data2 (name, email, file_path, code) VALUES (?, ?, ?, ?)';
    db.query(query, [name, email, filePath, uniqueCode], (err) => {
        if (err) {
            console.error(err);
            return res.json({ success: false, message: 'Database error' });
        }
        res.json({ success: true, code: uniqueCode, filePath });
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
