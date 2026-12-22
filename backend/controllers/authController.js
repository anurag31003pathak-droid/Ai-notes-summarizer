import bcrypt from 'bcryptjs';
import { signToken } from '../middleware/authMiddleware.js';
import {
  createUser,
  findUserByEmail,
  findUserById,
  getUserStats,
  updateUserById,
} from '../services/dataService.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const register = async (req, res, next) => {
  try {
    const { name, email, password, course } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ message: 'Please enter a valid full name (at least 2 characters).' });
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      return res.status(400).json({
        message: 'Password must include at least one letter and one number.',
      });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await createUser({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      course: course?.trim() || 'Computer Science & Engineering',
    });

    const token = signToken(user._id);
    res.status(201).json({
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const { password: _, ...safeUser } = user;
    const token = signToken(user._id);
    res.json({
      token,
      user: safeUser,
    });
  } catch (error) {
    next(error);
  }
};

export const demoLogin = async (req, res, next) => {
  try {
    let demoUser = await findUserByEmail('demo@ainotes.edu');
    if (!demoUser) {
      const hashedPassword = await bcrypt.hash('Demo@1234', 10);
      demoUser = await createUser({
        name: 'Aarav Sharma',
        email: 'demo@ainotes.edu',
        password: hashedPassword,
        course: 'B.Tech Computer Science',
      });
    }

    const { password: _, ...safeUser } = demoUser;
    const token = signToken(demoUser._id);
    res.json({
      token,
      user: safeUser,
      isDemoAccount: true,
    });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const user = await findUserById(req.user._id);
    const stats = await getUserStats(req.user._id);
    res.json({
      user,
      stats,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, course, themePreference } = req.body;
    const updates = {};

    if (name !== undefined) {
      if (name.trim().length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters.' });
      }
      updates.name = name.trim();
    }
    if (course !== undefined) {
      updates.course = course.trim();
    }
    if (themePreference === 'light' || themePreference === 'dark') {
      updates.themePreference = themePreference;
    }

    const updated = await updateUserById(req.user._id, updates);
    res.json({ user: updated });
  } catch (error) {
    next(error);
  }
};
