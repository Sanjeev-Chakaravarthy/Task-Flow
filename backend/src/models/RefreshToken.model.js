/**
 * @module models/RefreshToken
 * @description Stores hashed refresh tokens with expiry and revocation support.
 * A TTL index on expiresAt ensures expired tokens are automatically purged.
 */

const mongoose = require('mongoose');

const refreshTokenSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: [true, 'Token is required'],
      unique: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    expiresAt: {
      type: Date,
      required: [true, 'Expiration date is required'],
    },
    isRevoked: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  },
);

/* ── Indexes ─────────────────────────────────────────────────────────── */
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

/* ── Instance methods ────────────────────────────────────────────────── */

/**
 * Check whether the token has passed its expiration date.
 * @returns {boolean}
 */
refreshTokenSchema.methods.isExpired = function isExpired() {
  return this.expiresAt < new Date();
};

const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);

module.exports = RefreshToken;
