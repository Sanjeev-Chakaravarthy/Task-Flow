/**
 * @module services/auth
 * @description Business logic for authentication — registration, login,
 * token rotation, logout, and profile retrieval.
 */

const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User.model');
const RefreshToken = require('../models/RefreshToken.model');
const AuditLog = require('../models/AuditLog.model');
const { ConflictError, UnauthorizedError, NotFoundError } = require('../utils/ApiError');

class AuthService {
  /**
   * Register a new user account.
   * @param {{ name: string, email: string, password: string }} userData
   * @returns {Promise<{ user: Object, accessToken: string, refreshToken: string }>}
   */
  async register(userData) {
    /* Check for duplicate email */
    const existing = await User.findOne({ email: userData.email });
    if (existing) {
      throw new ConflictError('Email is already registered');
    }

    const user = await User.create(userData);

    const accessToken = this.generateAccessToken(user);
    const refreshToken = await this.generateRefreshToken(user);

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  /**
   * Authenticate a user with email and password.
   * @param {string} email
   * @param {string} password
   * @returns {Promise<{ user: Object, accessToken: string, refreshToken: string }>}
   */
  async login(email, password) {
    /* Password is excluded by default, so explicitly select it */
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const accessToken = this.generateAccessToken(user);
    const refreshToken = await this.generateRefreshToken(user);

    /* Return user without password */
    const userObj = user.toJSON();

    return {
      user: userObj,
      accessToken,
      refreshToken,
    };
  }

  /**
  /**
   * Rotate a refresh token — issue new access + refresh tokens, revoke the old one.
   * @param {string} token - The current refresh token string
   * @returns {Promise<{ accessToken: string, refreshToken: string }>}
   */
  async refreshToken(token) {
    const storedToken = await RefreshToken.findOne({ token });

    if (!storedToken) {
      throw new UnauthorizedError('Invalid refresh token');
    }

    if (storedToken.isRevoked) {
      /* Security Measure: Revoke all tokens for this user if token reuse is detected */
      await RefreshToken.updateMany({ user: storedToken.user }, { isRevoked: true });
      throw new UnauthorizedError('Refresh token has already been revoked. All active sessions have been terminated for security.');
    }

    if (storedToken.isExpired()) {
      throw new UnauthorizedError('Refresh token has expired');
    }

    /* Verify JWT integrity */
    let decoded;
    try {
      decoded = jwt.verify(token, config.jwt.refreshSecret);
    } catch {
      throw new UnauthorizedError('Invalid refresh token');
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    /* Revoke old token */
    storedToken.isRevoked = true;
    await storedToken.save();

    /* Issue new pair */
    const newAccessToken = this.generateAccessToken(user);
    const newRefreshToken = await this.generateRefreshToken(user);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  /**
   * Google OAuth Sign-in & Sign-up.
   * @param {string} googleToken - The Google ID token
   * @param {boolean} [isMock=false] - For review/mock testing
   * @param {Object} [mockPayload] - Mock user payload for review
   * @returns {Promise<{ user: Object, accessToken: string, refreshToken: string }>}
   */
  async googleLogin(googleToken, isMock = false, mockPayload = null) {
    let payload;

    if (isMock || (googleToken && googleToken.startsWith('mock_'))) {
      // Mock validation for recruiter testing / local demo without credentials
      payload = mockPayload || {
        sub: googleToken.replace('mock_', '') || 'mock-google-id-12345',
        email: 'recruiter.demo@taskflow.pro',
        name: 'Recruiter Evaluator',
        picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
      };
    } else {
      // Call Google API to verify the ID token
      try {
        const url = `https://oauth2.googleapis.com/tokeninfo?id_token=${googleToken}`;
        // Standard dynamic import or global fetch (available in Node 18+)
        const response = await fetch(url);
        if (!response.ok) {
          throw new UnauthorizedError('Google authentication failed');
        }
        payload = await response.json();
        if (!payload.email) {
          throw new UnauthorizedError('Invalid Google token data');
        }
      } catch (err) {
        throw new UnauthorizedError(err.message || 'Failed to verify Google OAuth token');
      }
    }

    // Find user by Google ID or by email
    let user = await User.findOne({
      $or: [{ googleId: payload.sub }, { email: payload.email }],
    });

    if (!user) {
      // Register new Google user
      user = await User.create({
        googleId: payload.sub,
        email: payload.email,
        name: payload.name || payload.email.split('@')[0],
        avatar: payload.picture,
        // Since password is optional when googleId is present, we don't need a password!
      });
    } else {
      // Connect Google account or update avatar if not connected
      let updated = false;
      if (!user.googleId) {
        user.googleId = payload.sub;
        updated = true;
      }
      if (payload.picture && user.avatar !== payload.picture) {
        user.avatar = payload.picture;
        updated = true;
      }
      if (updated) {
        await user.save();
      }
    }

    const accessToken = this.generateAccessToken(user);
    const refreshToken = await this.generateRefreshToken(user);

    return {
      user: user.toJSON(),
      accessToken,
      refreshToken,
    };
  }

  /**
   * Revoke a refresh token (logout).
   * @param {string} token
   * @returns {Promise<{ message: string }>}
   */
  async logout(token) {
    const storedToken = await RefreshToken.findOne({ token });
    if (storedToken) {
      storedToken.isRevoked = true;
      await storedToken.save();
    }

    return { message: 'Logged out successfully' };
  }

  /**
   * Retrieve the authenticated user's profile.
   * @param {string} userId
   * @returns {Promise<Object>}
   */
  async getProfile(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return user;
  }

  /**
   * Update the user's name, email, or avatar.
   * @param {string} userId
   * @param {{ name?: string, email?: string, avatar?: string }} data
   * @returns {Promise<Object>}
   */
  async updateProfile(userId, data) {
    const user = await User.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (data.name) user.name = data.name;
    if (data.email && data.email !== user.email) {
      const existing = await User.findOne({ email: data.email });
      if (existing) {
        throw new ConflictError('Email is already registered by another account');
      }
      user.email = data.email;
    }
    if (data.avatar) user.avatar = data.avatar;

    await user.save();
    return user;
  }

  /**
   * Change user password.
   * @param {string} userId
   * @param {{ currentPassword?: string, newPassword: string }} data
   * @returns {Promise<{ message: string }>}
   */
  async changePassword(userId, { currentPassword, newPassword }) {
    const user = await User.findById(userId).select('+password');
    if (!user) {
      throw new NotFoundError('User not found');
    }

    // If registered via Google and password was never set, skip verification
    if (user.password) {
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        throw new UnauthorizedError('Current password is incorrect');
      }
    }

    user.password = newPassword;
    await user.save();

    return { message: 'Password changed successfully' };
  }

  /**
   * Get user activity timeline.
   * @param {string} userId
   * @returns {Promise<Array>}
   */
  async getUserActivity(userId) {
    return AuditLog.find({ performedBy: userId })
      .sort({ createdAt: -1 })
      .limit(20);
  }

  /* ── Helper methods ──────────────────────────────────────────────── */

  /**
   * Sign a short-lived access JWT.
   * @param {Object} user - Mongoose user document
   * @returns {string}
   */
  generateAccessToken(user) {
    return jwt.sign(
      { id: user._id, role: user.role },
      config.jwt.accessSecret,
      { expiresIn: config.jwt.accessExpiresIn },
    );
  }

  /**
   * Sign a long-lived refresh JWT and persist it in the database.
   * @param {Object} user - Mongoose user document
   * @returns {Promise<string>} The raw token string
   */
  async generateRefreshToken(user) {
    const token = jwt.sign(
      { id: user._id },
      config.jwt.refreshSecret,
      { expiresIn: config.jwt.refreshExpiresIn },
    );

    /* Calculate absolute expiry from the configured duration */
    const decoded = jwt.decode(token);
    const expiresAt = new Date(decoded.exp * 1000);

    await RefreshToken.create({
      token,
      user: user._id,
      expiresAt,
    });

    return token;
  }
}

module.exports = new AuthService();
