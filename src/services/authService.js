import bcrypt from 'bcryptjs';
import pool from '../config/database.js';
import { generateToken } from '../utils/jwt.js';

export const registerUser = async (name, email, password) => {
  const hashedPassword = await bcrypt.hash(password, 10);
  
  const [result] = await pool.query(
    'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
    [name, email, hashedPassword]
  );
  
  const [users] = await pool.query(
    'SELECT id, name, email, role FROM users WHERE id = ?',
    [result.insertId]
  );
  
  const user = users[0];
  const token = generateToken({ id: user.id, email: user.email });
  
  return { user, token };
};

export const loginUser = async (email, password) => {
  const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  
  if (users.length === 0) {
    throw new Error('User not found');
  }
  
  const user = users[0];
  const isValidPassword = await bcrypt.compare(password, user.password);
  
  if (!isValidPassword) {
    throw new Error('Invalid password');
  }
  
  const token = generateToken({ id: user.id, email: user.email });
  
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    token
  };
};
