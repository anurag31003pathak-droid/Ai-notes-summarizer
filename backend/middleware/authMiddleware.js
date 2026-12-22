import jwt from 'jsonwebtoken';
import { findUserById } from '../services/dataService.js';

const getJwtSecret = () =>
  process.env.JWT_SECRET?.trim() || 'ai_notes_summarizer_dev_secret_key_fallback';

export const signToken = (userId) => {
  return jwt.sign({ id: String(userId) }, getJwtSecret(), { expiresIn: '7d' });
};

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required. Please log in.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await findUserById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: 'User account not found. Please log in again.' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired session token. Please log in again.' });
  }
};
