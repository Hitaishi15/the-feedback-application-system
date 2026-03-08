const express = require('express');
const router = express.Router();
const passport = require('passport');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const DepartmentCode = require('../models/DepartmentCode');
const { authenticateToken } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const { validate, authSchemas } = require('../middleware/validation');
const logger = require('../config/logger');

const JWT_SECRET = process.env.JWT_SECRET || 'your-jwt-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { 
      id: user._id, 
      email: user.email, 
      role: user.role 
    }, 
    JWT_SECRET, 
    { expiresIn: JWT_EXPIRES_IN }
  );
};

// Format user response
const formatUserResponse = (user) => ({
  id: user._id,
  email: user.email,
  name: user.name,
  profilePicture: user.profilePicture,
  role: user.role,
  department: user.department,
  semester: user.semester,
  departmentVerified: user.departmentVerified,
  googleId: user.googleId,
  createdAt: user.createdAt
});

// Register
router.post('/register', authLimiter, validate(authSchemas.register), async (req, res) => {
  try {
    const { email, password, name } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email already exists' });
    }

    const user = await User.create({ 
      email: email.toLowerCase(), 
      password, 
      name: name.trim() 
    });

    const token = generateToken(user);
    logger.info('User registered successfully', { email: user.email });
    console.log(`New user registered: ${user.email}`);

    res.status(201).json({ 
      success: true, 
      message: 'Account created successfully',
      token,
      user: formatUserResponse(user)
    });
  } catch (err) {
    logger.error('Registration error:', err);
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

// Login
router.post('/login', authLimiter, validate(authSchemas.login), async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      logger.warn('Login attempt with non-existent email', { email });
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check if account is locked
    if (user.isLocked) {
      const lockTimeRemaining = Math.ceil((user.lockUntil - Date.now()) / 60000);
      logger.warn('Login attempt on locked account', { email: user.email });
      return res.status(423).json({ 
        error: `Account is locked due to too many failed login attempts. Please try again in ${lockTimeRemaining} minutes.` 
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      await user.incLoginAttempts();
      logger.warn('Failed login attempt', { email: user.email, attempts: user.loginAttempts + 1 });
      
      const remainingAttempts = 5 - (user.loginAttempts + 1);
      if (remainingAttempts > 0) {
        return res.status(401).json({ 
          error: `Invalid email or password. ${remainingAttempts} attempts remaining before account lockout.` 
        });
      } else {
        return res.status(423).json({ 
          error: 'Account locked due to too many failed login attempts. Please try again in 15 minutes.' 
        });
      }
    }

    // Reset login attempts on successful login
    if (user.loginAttempts > 0 || user.lockUntil) {
      await user.resetLoginAttempts();
    }

    const token = generateToken(user);
    logger.info('User logged in successfully', { email: user.email });
    console.log(`User logged in: ${user.email}${user.role === 'admin' ? ' (Admin)' : ''}`);

    // Also set session for backward compatibility
    req.login(user, (err) => {
      if (err) logger.error('Session login error:', err);
    });

    res.json({ 
      success: true, 
      token,
      user: formatUserResponse(user)
    });
  } catch (err) {
    logger.error('Login error:', err);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

// Google OAuth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/google/callback', 
  passport.authenticate('google', { 
    failureRedirect: `${process.env.CLIENT_URL || 'http://localhost:3001'}/login?error=google_auth_failed` 
  }),
  (req, res) => {
    const token = generateToken(req.user);
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:3001';
    
    // Log Google login activity
    logger.info('User logged in via Google', { email: req.user.email });
    console.log(`User logged in via Google: ${req.user.email}${req.user.role === 'admin' ? ' (Admin)' : ''}`);
    
    res.redirect(`${clientUrl}/auth/callback?token=${token}`);
  }
);

// Verify department code
router.post('/verify-department', authenticateToken, validate(authSchemas.verifyDepartment), async (req, res) => {
  try {
    const { departmentCode, department } = req.body;

    const validCode = await DepartmentCode.findOne({ 
      code: departmentCode.toUpperCase(), 
      department: department.toUpperCase(), 
      isActive: true 
    });

    if (!validCode) {
      logger.warn('Invalid department code attempt', { department, userId: req.user.id });
      return res.status(403).json({ error: 'Invalid department code. Please contact your department.' });
    }

    const user = await User.findById(req.user.id);
    user.department = department.toUpperCase();
    user.departmentVerified = true;
    await user.save();

    logger.info('Department verified successfully', { email: user.email, department: user.department });
    console.log(`Department verified: ${user.email} - ${user.department}`);

    res.json({ 
      success: true, 
      message: 'Department verified successfully',
      user: formatUserResponse(user)
    });
  } catch (err) {
    logger.error('Department verification error:', err);
    res.status(500).json({ error: 'Verification failed. Please try again.' });
  }
});

// Logout
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const userEmail = user?.email || req.user?.email || 'Unknown user';
    
    console.log(`User logged out: ${userEmail}`);
    logger.info('User logged out', { email: userEmail });
    
    req.logout((err) => {
      if (err) {
        console.error('Logout error:', err);
        logger.error('Logout error:', err);
      }
    });
    
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    console.log('User logged out');
    res.json({ success: true, message: 'Logged out successfully' });
  }
});

// Get current user (JWT)
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user: formatUserResponse(user) });
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ error: 'Failed to get user data' });
  }
});

// Refresh token
router.post('/refresh-token', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const token = generateToken(user);
    res.json({ success: true, token });
  } catch (err) {
    res.status(500).json({ error: 'Failed to refresh token' });
  }
});

// Update profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { name, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update name if provided
    if (name && name.trim()) {
      user.name = name.trim();
    }

    // Update password if provided
    if (newPassword) {
      // For Google users, don't allow password changes
      if (user.googleId) {
        return res.status(400).json({ error: 'Cannot change password for Google accounts' });
      }

      // Verify current password
      if (!currentPassword) {
        return res.status(400).json({ error: 'Current password is required to set a new password' });
      }

      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(401).json({ error: 'Current password is incorrect' });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ error: 'New password must be at least 6 characters' });
      }

      user.password = newPassword;
    }

    await user.save();
    logger.info('Profile updated successfully', { userId: user._id, email: user.email });

    res.json({ 
      success: true, 
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        profilePicture: user.profilePicture,
        role: user.role,
        department: user.department,
        semester: user.semester,
        departmentVerified: user.departmentVerified,
        googleId: user.googleId,
        createdAt: user.createdAt
      }
    });
  } catch (err) {
    logger.error('Profile update error:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

module.exports = router;
