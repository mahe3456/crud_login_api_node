const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const router = express.Router();
const db = require('../db');
const verifyToken = require('../middleware/authmiddleware');
require('dotenv').config();

const SECRET_KEY = process.env.JWT_SECRET || 'mysecretkey';

/* ===================== REGISTER ===================== */
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: 'All fields are required' });

    const [existing] = await db.query('SELECT * FROM userinfo WHERE email = ?', [email]);
    if (existing.length > 0)
      return res.status(400).json({ message: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.query('INSERT INTO userinfo (name, email, password) VALUES (?, ?, ?)', [
      name,
      email,
      hashedPassword,
    ]);

    res.status(201).json({ message: '✅ User registered successfully' });
  } catch (err) {
    console.error('❌ Error in /register:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

/* ===================== LOGIN ===================== */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: 'Email and password required' });

    const [rows] = await db.query('SELECT * FROM userinfo WHERE email = ?', [email]);
    if (rows.length === 0)
      return res.status(404).json({ message: 'User not found' });

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: 'Invalid password' });

    const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY, { expiresIn: '1h' });

    res.json({ message: '✅ Login successful', token });
  } catch (err) {
    console.error('❌ Error in /login:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

/* ===================== GET USERS ===================== */
router.get('/users', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, name, email FROM userinfo');
    res.json(rows);
  } catch (err) {
    console.error('❌ Error in /users:', err);
    res.status(500).json({ message: 'Error fetching users' });
  }
});

/* ===================== UPDATE USER ===================== */
router.put('/update/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: 'All fields are required' });

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.query('UPDATE userinfo SET name = ?, email = ?, password = ? WHERE id = ?', [
      name,
      email,
      hashedPassword,
      id,
    ]);

    res.json({ message: '✅ User updated successfully' });
  } catch (err) {
    console.error('❌ Error in /update:', err);
    res.status(500).json({ message: 'Error updating user' });
  }
});

/* ===================== DELETE USER (Authenticated) ===================== */
router.delete('/deleteUser', verifyToken, async (req, res) => {
  try {
    const { email, password } = req.body;
    const userIdFromToken = req.user.id;
    const emailFromToken = req.user.email;

    if (!email || !password)
      return res.status(400).json({ message: '⚠️ Email and password are required' });

    if (email !== emailFromToken)
      return res.status(403).json({ message: '❌ You can only delete your own account!' });

    const [userRows] = await db.query('SELECT * FROM userinfo WHERE id = ?', [userIdFromToken]);
    if (userRows.length === 0)
      return res.status(404).json({ message: 'User not found' });

    const user = userRows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: '❌ Incorrect password' });

    await db.query('DELETE FROM userinfo WHERE id = ?', [userIdFromToken]);
    res.json({ message: '✅ Account deleted successfully' });
  } catch (err) {
    console.error('❌ Error in /deleteUser:', err);
    res.status(500).json({ message: 'Error deleting account' });
  }
});

/* ===================== RESET PASSWORD ===================== */
router.post('/reset-password', async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword)
      return res.status(400).json({ message: 'All fields are required' });

    const [rows] = await db.query('SELECT * FROM userinfo WHERE email = ?', [email]);
    if (rows.length === 0)
      return res.status(404).json({ message: 'User not found' });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE userinfo SET password = ? WHERE email = ?', [hashedPassword, email]);

    res.json({ message: '✅ Password updated successfully' });
  } catch (err) {
    console.error('❌ Error in /reset-password:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
