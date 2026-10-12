const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded images statically
// We will store uploaded gallery images directly in the frontend's public folder for simplicity in dev
const uploadDir = path.join(__dirname, '../public/images/gallery');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer config for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Database Setup
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    
    // Create Contacts Table
    db.run(`CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      city TEXT,
      address TEXT,
      message TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Create Content Table (Key-Value pair)
    db.run(`CREATE TABLE IF NOT EXISTS content (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )`);
  }
});

// --- API ROUTES ---

// 1. Contact Form Submission
app.post('/api/contact', (req, res) => {
  const { name, studentName, email, phone, studentPhone, studentAge, city, address, studentAddress, message, type } = req.body;
  
  const submitName = studentName ? `${studentName} (Age: ${studentAge || 'N/A'}) [Student]` : name;
  const submitEmail = email || (studentPhone ? `student_${studentPhone}@enquiry.local` : 'student@enquiry.local');
  const submitPhone = studentPhone || phone || '';
  const submitAddress = studentAddress || address || '';

  if (!submitName) {
    return res.status(400).json({ error: 'Name is required' });
  }

  const sql = `INSERT INTO contacts (name, email, phone, city, address, message) VALUES (?, ?, ?, ?, ?, ?)`;
  db.run(sql, [submitName, submitEmail, submitPhone, city, submitAddress, message], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true, id: this.lastID });
  });
});

// 2. Get All Contacts (Admin)
app.get('/api/contact', (req, res) => {
  db.all(`SELECT * FROM contacts ORDER BY created_at DESC`, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// --- NEW CONTENT ROUTES ---
// Get Global Content
app.get('/api/content', (req, res) => {
  db.get(`SELECT value FROM content WHERE key = 'global_content'`, (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (row) {
      res.json(JSON.parse(row.value));
    } else {
      res.json({}); // Return empty object if not set
    }
  });
});

// Update Global Content
app.put('/api/content', (req, res) => {
  const contentString = JSON.stringify(req.body);
  
  db.run(`INSERT INTO content (key, value) VALUES ('global_content', ?)
          ON CONFLICT(key) DO UPDATE SET value = ?`, 
          [contentString, contentString], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true });
  });
});

// 3. Simple Admin Login (Hardcoded for prototype)
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'admin' && password === 'admin123') {
    res.json({ success: true, token: 'fake-jwt-token-123' });
  } else {
    res.status(401).json({ success: false, error: 'Invalid credentials' });
  }
});

// 4. Get Gallery Images
// Instead of storing in DB, we can just read the public/images/gallery folder
app.get('/api/gallery', (req, res) => {
  fs.readdir(uploadDir, (err, files) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    const images = files.filter(file => file.match(/\.(jpg|jpeg|png|gif)$/i))
                        .map(file => `/images/gallery/${file}`);
    res.json(images);
  });
});

// 5. Upload Gallery Image
app.post('/api/gallery', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  res.json({ success: true, imageUrl: `/images/gallery/${req.file.filename}` });
});

// 6. Delete Gallery Image
app.delete('/api/gallery', (req, res) => {
  const { imageUrl } = req.body;
  if (!imageUrl) return res.status(400).json({ error: 'Image URL required' });
  
  const filename = path.basename(imageUrl);
  const filePath = path.join(uploadDir, filename);
  
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'File not found' });
  }
});


// Start server
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
