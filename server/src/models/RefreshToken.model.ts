import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IRefreshToken extends Document {
  userId: mongoose.Types.ObjectId;
  token: string;
  expiresAt: Date;
  isRevoked: boolean;
  revokedAt?: Date;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
  updatedAt: Date;

  // Instance methods
  revoke(): Promise<void>;
  isExpired(): boolean;
}

export interface IRefreshTokenModel extends Model<IRefreshToken> {
  findByToken(token: string): Promise<IRefreshToken | null>;
  findByUser(userId: string): Promise<IRefreshToken[]>;
  revokeAllForUser(userId: string): Promise<void>;
  cleanupExpired(): Promise<number>;
}

const RefreshTokenSchema = new Schema<IRefreshToken, IRefreshTokenModel>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },
    isRevoked: {
      type: Boolean,
      default: false,
      index: true,
    },
    revokedAt: {
      type: Date,
    },
    ipAddress: {
      type: String,
    },
    userAgent: {
      type: String,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (_doc: any, ret: any) {
        delete ret.token;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Indexes
RefreshTokenSchema.index({ userId: 1, isRevoked: 1, expiresAt: 1 });
RefreshTokenSchema.index({ token: 1 }, { unique: true });
RefreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index

// Instance method: Revoke token
RefreshTokenSchema.methods.revoke = async function (): Promise<void> {
  this.isRevoked = true;
  this.revokedAt = new Date();
  await this.save();
};

// Instance method: Check if expired
RefreshTokenSchema.methods.isExpired = function (): boolean {
  return this.expiresAt < new Date();
};

// Static method: Find by token
RefreshTokenSchema.statics.findByToken = async function (
  token: string
): Promise<IRefreshToken | null> {
  return this.findOne({ token, isRevoked: false });
};

// Static method: Find by user
RefreshTokenSchema.statics.findByUser = async function (
  userId: string
): Promise<IRefreshToken[]> {
  return this.find({ userId, isRevoked: false, expiresAt: { $gt: new Date() } });
};

// Static method: Revoke all tokens for user
RefreshTokenSchema.statics.revokeAllForUser = async function (
  userId: string
): Promise<void> {
  await this.updateMany(
    { userId, isRevoked: false },
    { isRevoked: true, revokedAt: new Date() }
  );
};

// Static method: Cleanup expired tokens
RefreshTokenSchema.statics.cleanupExpired = async function (): Promise<number> {
  const result = await this.deleteMany({
    $or: [
      { expiresAt: { $lt: new Date() } },
      { isRevoked: true, revokedAt: { $lt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }, // Delete revoked tokens older than 7 days
    ],
  });
  return result.deletedCount || 0;
};

const RefreshToken = mongoose.model<IRefreshToken, IRefreshTokenModel>(
  'RefreshToken',
  RefreshTokenSchema
);

export default RefreshToken;

