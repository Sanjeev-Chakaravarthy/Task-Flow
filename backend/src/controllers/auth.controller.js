const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const authService = require('../services/auth.service');
const AuditLog = require('../models/AuditLog.model');
const config = require('../config');

// Helper to set secure cookies
const setTokenCookies = (res, result) => {
  const isProduction = process.env.NODE_ENV === 'production';
  
  res.cookie('accessToken', result.accessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 15 * 60 * 1000, // 15 mins
  });

  res.cookie('refreshToken', result.refreshToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

// Helper to clear cookies
const clearTokenCookies = (res) => {
  const isProduction = process.env.NODE_ENV === 'production';
  res.clearCookie('accessToken', { httpOnly: true, secure: isProduction, sameSite: isProduction ? 'none' : 'lax' });
  res.clearCookie('refreshToken', { httpOnly: true, secure: isProduction, sameSite: isProduction ? 'none' : 'lax' });
};

/**
 * @desc    Register a new user
 * @route   POST /api/v1/auth/register
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  setTokenCookies(res, result);

  // Write audit log
  await AuditLog.create({
    action: 'REGISTER',
    entity: 'User',
    entityId: result.user._id,
    performedBy: result.user._id,
    ipAddress: req.ip,
    userAgent: req.get('User-Agent'),
  }).catch(() => {});

  return ApiResponse.created(res, result, 'User registered successfully');
});

/**
 * @desc    Login user
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.login(email, password);
  setTokenCookies(res, result);

  // Write audit log
  await AuditLog.create({
    action: 'LOGIN',
    entity: 'User',
    entityId: result.user._id,
    performedBy: result.user._id,
    ipAddress: req.ip,
    userAgent: req.get('User-Agent'),
  }).catch(() => {});

  return ApiResponse.success(res, result, 'Login successful');
});

/**
 * @desc    Google OAuth login
 * @route   POST /api/v1/auth/google
 * @access  Public
 */
const google = asyncHandler(async (req, res) => {
  const { token, isMock, mockPayload } = req.body;
  const result = await authService.googleLogin(token, isMock, mockPayload);
  setTokenCookies(res, result);

  // Write audit log
  await AuditLog.create({
    action: 'LOGIN',
    entity: 'User',
    entityId: result.user._id,
    performedBy: result.user._id,
    ipAddress: req.ip,
    userAgent: req.get('User-Agent'),
  }).catch(() => {});

  return ApiResponse.success(res, result, 'Google login successful');
});

/**
 * @desc    Google OAuth callback (Passport)
 * @route   GET /api/v1/auth/google/callback
 * @access  Public
 */
const googleCallback = asyncHandler(async (req, res) => {
  const user = req.user;
  
  if (!user) {
    return res.redirect(`${config.cors.origin}/login?error=Google auth failed`);
  }

  // Generate tokens
  const accessToken = authService.generateAccessToken(user);
  const refreshToken = await authService.generateRefreshToken(user);

  const result = {
    user,
    accessToken,
    refreshToken,
  };

  // Set HTTP-only cookies
  setTokenCookies(res, result);

  // Write audit log
  await AuditLog.create({
    action: 'LOGIN',
    entity: 'User',
    entityId: user._id,
    performedBy: user._id,
    ipAddress: req.ip,
    userAgent: req.get('User-Agent'),
  }).catch(() => {});

  // Put tokens in the URL fragment so browsers and servers do not send them in HTTP requests.
  return res.redirect(`${config.cors.origin}/dashboard#token=${encodeURIComponent(accessToken)}&refreshToken=${encodeURIComponent(refreshToken)}`);
});

/**
 * @desc    Refresh access token
 * @route   POST /api/v1/auth/refresh-token / /api/v1/auth/refresh
 * @access  Public
 */
const refreshToken = asyncHandler(async (req, res) => {
  // Try reading refresh token from request body or cookies
  const token = req.body.refreshToken || req.cookies.refreshToken;
  const result = await authService.refreshToken(token);
  setTokenCookies(res, result);
  return ApiResponse.success(res, result, 'Token refreshed successfully');
});

/**
 * @desc    Logout user (revoke refresh token)
 * @route   POST /api/v1/auth/logout
 * @access  Private
 */
const logout = asyncHandler(async (req, res) => {
  const token = req.body.refreshToken || req.cookies.refreshToken;
  const result = await authService.logout(token);
  clearTokenCookies(res);

  // Write audit log
  if (req.user) {
    await AuditLog.create({
      action: 'LOGOUT',
      entity: 'User',
      entityId: req.user.id,
      performedBy: req.user.id,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
    }).catch(() => {});
  }

  return ApiResponse.success(res, result, 'Logged out successfully');
});

/**
 * @desc    Get current user profile
 * @route   GET /api/v1/auth/me
 * @access  Private
 */
const getProfile = asyncHandler(async (req, res) => {
  const user = await authService.getProfile(req.user.id);
  return ApiResponse.success(res, user, 'Profile retrieved successfully');
});

/**
 * @desc    Update current user profile
 * @route   PUT /api/v1/auth/profile
 * @access  Private
 */
const updateProfile = asyncHandler(async (req, res) => {
  const result = await authService.updateProfile(req.user.id, req.body);
  return ApiResponse.success(res, result, 'Profile updated successfully');
});

/**
 * @desc    Change current user password
 * @route   PUT /api/v1/auth/password
 * @access  Private
 */
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const result = await authService.changePassword(req.user.id, { currentPassword, newPassword });
  return ApiResponse.success(res, result, 'Password changed successfully');
});

/**
 * @desc    Get user activity logs
 * @route   GET /api/v1/auth/activity
 * @access  Private
 */
const getActivity = asyncHandler(async (req, res) => {
  const result = await authService.getUserActivity(req.user.id);
  return ApiResponse.success(res, result, 'Activity logs retrieved successfully');
});

module.exports = {
  register,
  login,
  google,
  googleCallback,
  refreshToken,
  logout,
  getProfile,
  updateProfile,
  changePassword,
  getActivity,
};
