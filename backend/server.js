const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./database');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'your-secret-key';

app.use(cors());
app.use(express.json());

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Auth Routes
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      }
    });
  });
});

// Schools Routes
app.get('/api/schools', authenticateToken, (req, res) => {
  db.all('SELECT * FROM schools', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.post('/api/schools', authenticateToken, (req, res) => {
  const { name, principal, address, latitude, longitude } = req.body;
  
  db.run(
    'INSERT INTO schools (name, principal, address, latitude, longitude) VALUES (?, ?, ?, ?, ?)',
    [name, principal, address, latitude, longitude],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id: this.lastID });
    }
  );
});

// Students Routes
app.get('/api/students/:schoolId', authenticateToken, (req, res) => {
  const { schoolId } = req.params;
  
  db.all('SELECT * FROM students WHERE school_id = ?', [schoolId], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.post('/api/students', authenticateToken, (req, res) => {
  const { school_id, name, gender, grade, has_allergy, allergy_description } = req.body;
  
  db.run(
    'INSERT INTO students (school_id, name, gender, grade, has_allergy, allergy_description) VALUES (?, ?, ?, ?, ?, ?)',
    [school_id, name, gender, grade, has_allergy, allergy_description],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id: this.lastID });
    }
  );
});

// Monitoring Routes
app.get('/api/monitoring/today', authenticateToken, (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  
  db.get(
    'SELECT * FROM monitoring WHERE date = ?',
    [today],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(row || { cooked_portions: 0, packed_portions: 0, delivered_portions: 0 });
    }
  );
});

app.post('/api/monitoring/update', authenticateToken, (req, res) => {
  const { field, value } = req.body;
  const today = new Date().toISOString().split('T')[0];
  const allowedFields = ['cooked_portions', 'packed_portions', 'delivered_portions'];
  
  if (!allowedFields.includes(field)) {
    return res.status(400).json({ error: 'Invalid field' });
  }

  // Check if record exists for today
  db.get('SELECT * FROM monitoring WHERE date = ?', [today], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (row) {
      // Update existing record
      db.run(
        `UPDATE monitoring SET ${field} = ? WHERE date = ?`,
        [value, today],
        function(err) {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          res.json({ success: true });
        }
      );
    } else {
      // Insert new record
      const data = { date: today };
      data[field] = value;
      
      db.run(
        `INSERT INTO monitoring (date, cooked_portions, packed_portions, delivered_portions) VALUES (?, ?, ?, ?)`,
        [today, 0, 0, 0],
        function(err) {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          // Now update the specific field
          db.run(
            `UPDATE monitoring SET ${field} = ? WHERE date = ?`,
            [value, today],
            function(err) {
              if (err) {
                return res.status(500).json({ error: err.message });
              }
              res.json({ success: true });
            }
          );
        }
      );
    }
  });
});

// Berita Acara Routes
app.post('/api/berita-acara', authenticateToken, (req, res) => {
  const { school_id, portions_delivered, received_by, delivered_by, delivery_date } = req.body;
  
  db.run(
    'INSERT INTO berita_acara (school_id, portions_delivered, received_by, delivered_by, delivery_date) VALUES (?, ?, ?, ?, ?)',
    [school_id, portions_delivered, received_by, delivered_by, delivery_date],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id: this.lastID });
    }
  );
});

app.get('/api/berita-acara', authenticateToken, (req, res) => {
  db.all(`
    SELECT ba.*, s.name as school_name 
    FROM berita_acara ba 
    LEFT JOIN schools s ON ba.school_id = s.id 
    ORDER BY ba.created_at DESC
  `, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});