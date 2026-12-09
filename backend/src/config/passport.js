/**
 * @module config/passport
 * @description Configures Passport.js with the Google OAuth 2.0 Strategy.
 */

const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User.model');

const isProd = process.env.NODE_ENV === 'production' || process.env.RENDER === 'true';
if (isProd && (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET)) {
  throw new Error('GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are required in production');
}
let callbackURL = process.env.GOOGLE_CALLBACK_URL || '/api/v1/auth/google/callback';
if (isProd && (callbackURL.includes('localhost') || callbackURL.includes('127.0.0.1'))) {
  callbackURL = 'https://task-flow-gqpb.onrender.com/api/v1/auth/google/callback';
}

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID || 'mock-google-client-id',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'mock-google-client-secret',
      callbackURL,
      proxy: true,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await User.findOne({ googleId: profile.id });
        
        if (!user && profile.emails && profile.emails[0]) {
          user = await User.findOne({ email: profile.emails[0].value });
        }

        const avatarUrl = profile.photos && profile.photos[0] ? profile.photos[0].value : '';

        if (!user) {
          // Register new user
          user = await User.create({
            googleId: profile.id,
            name: profile.displayName,
            email: profile.emails[0].value,
            avatar: avatarUrl,
          });
        } else {
          // Connect Google ID or update avatar if missing
          let updated = false;
          if (!user.googleId) {
            user.googleId = profile.id;
            updated = true;
          }
          if (avatarUrl && user.avatar !== avatarUrl) {
            user.avatar = avatarUrl;
            updated = true;
          }
          if (updated) {
            await user.save();
          }
        }

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    },
  ),
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

module.exports = passport;
