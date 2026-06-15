import { validateUrl } from '../utils/validateUrl.js';

export const validateSignup = (req, res, next) => {
  const { name, email, password, confirmPassword } = req.body;

  if (!name || name.trim() === '') {
    return res.status(400).json({ message: 'Full Name is required' });
  }

  const emailRegex = /^\S+@\S+\.\S+$/;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address' });
  }

  if (!password || password.length < 8) {
    return res.status(400).json({ message: 'Password must contain minimum 8 characters' });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ message: 'Passwords do not match' });
  }

  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  const emailRegex = /^\S+@\S+\.\S+$/;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address' });
  }

  if (!password || password.length < 8) {
    return res.status(400).json({ message: 'Password must contain minimum 8 characters' });
  }

  next();
};

export const validateUrlInput = (req, res, next) => {
  const { originalUrl } = req.body;

  if (!originalUrl || !validateUrl(originalUrl)) {
    return res.status(400).json({ message: 'Please enter a valid URL' });
  }

  next();
};
