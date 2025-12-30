import mongoose, { Schema, Document, Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { generateToken } from '../utils/jwt';

export interface IUser extends Document {
  email: string;
  username: string;
  password?: string;
  role: 'producer' | 'listener';
  avatar?: string;
  oauthProvider?: 'google' | 'github' | 'spotify';
  oauthId?: string;
  provider?: 'google' | 'github' | 'spotify' | 'local';
  providerId?: string;
  refreshTokens?: string[];
  bio?: string;
  isVerified: boolean;
  isActive: boolean;
  lastLoginAt?: Date;
  stats: {
    sessionsHosted: number;
    sessionsJoined: number;
    sessionsCreated: number;
    elementsUploaded: number;
    votesCast: number;
    totalVotesReceived: number;
    songsCreated: number;
  };
  preferences: {
    notifications: {
      email: boolean;
      push: boolean;
      sessionUpdates: boolean;
      newSongs: boolean;
      emailUpdates: boolean;
    };
    preferredGenres?: string[];
  };
  createdAt: Date;
  updatedAt: Date;

  // Instance methods
  comparePassword(candidatePassword: string): Promise<boolean>;
  generateAuthToken(): string;
  generateRefreshToken(): string;
  toJSON(): any;
}

export interface IUserModel extends Model<IUser> {
  findByEmail(email: string): Promise<IUser | null>;
  findByOAuth(provider: string, oauthId: string): Promise<IUser | null>;
  findByCredentials(email: string, password: string): Promise<IUser | null>;
}

const UserSchema = new Schema<IUser, IUserModel>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      validate: {
        validator: (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
        message: 'Invalid email format',
      },
    },
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [30, 'Username cannot exceed 30 characters'],
      index: true,
    },
    password: {
      type: String,
      select: false, // Don't return password by default
      minlength: [8, 'Password must be at least 8 characters'],
    },
    role: {
      type: String,
      enum: ['producer', 'listener'],
      default: 'listener',
      index: true,
    },
    avatar: {
      type: String,
    },
    oauthProvider: {
      type: String,
      enum: ['google', 'github', 'spotify'],
    },
    oauthId: {
      type: String,
    },
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
      trim: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
    },
    provider: {
      type: String,
      enum: ['google', 'github', 'spotify', 'local'],
      default: 'local',
    },
    providerId: {
      type: String,
    },
    refreshTokens: {
      type: [String],
      default: [],
      select: false, // Don't return by default
    },
    stats: {
      sessionsHosted: {
        type: Number,
        default: 0,
      },
      sessionsJoined: {
        type: Number,
        default: 0,
      },
      sessionsCreated: {
        type: Number,
        default: 0,
      },
      elementsUploaded: {
        type: Number,
        default: 0,
      },
      votesCast: {
        type: Number,
        default: 0,
      },
      totalVotesReceived: {
        type: Number,
        default: 0,
      },
      songsCreated: {
        type: Number,
        default: 0,
      },
    },
    preferences: {
      notifications: {
        email: {
          type: Boolean,
          default: true,
        },
        push: {
          type: Boolean,
          default: true,
        },
        sessionUpdates: {
          type: Boolean,
          default: true,
        },
        newSongs: {
          type: Boolean,
          default: true,
        },
        emailUpdates: {
          type: Boolean,
          default: false,
        },
      },
      preferredGenres: {
        type: [String],
        default: [],
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function (_doc: any, ret: any) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
    },
  }
);

// Indexes
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ username: 1 }, { unique: true });
UserSchema.index({ oauthProvider: 1, oauthId: 1 });
UserSchema.index({ role: 1, isActive: 1 });
UserSchema.index({ createdAt: -1 });

// Virtual for full name (if needed in future)
UserSchema.virtual('displayName').get(function (this: IUser) {
  return this.username;
});

// Pre-save middleware: Hash password before saving
UserSchema.pre('save', async function (this: IUser & { isModified: (path: string) => boolean }, next: (err?: Error) => void) {
  if (!this.isModified('password') || !this.password) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error: any) {
    next(error);
  }
});

// Note: lastLoginAt should be updated via instance method or application logic
// Pre-save middleware removed to avoid conflicts

// Instance method: Compare password
UserSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  if (!this.password) {
    return false;
  }
  return bcrypt.compare(candidatePassword, this.password);
};

// Instance method: Generate authentication token
UserSchema.methods.generateAuthToken = function (this: IUser): string {
  return generateToken({
    id: this._id.toString(),
    email: this.email,
    role: this.role,
  });
};

// Instance method: Generate refresh token
UserSchema.methods.generateRefreshToken = function (this: IUser): string {
  const crypto = require('crypto');
  const refreshToken = crypto.randomBytes(40).toString('hex');
  
  // Add to refreshTokens array (if not already present)
  if (!this.refreshTokens) {
    this.refreshTokens = [];
  }
  
  // Keep only last 5 refresh tokens
  if (this.refreshTokens.length >= 5) {
    this.refreshTokens = this.refreshTokens.slice(-4);
  }
  
  this.refreshTokens.push(refreshToken);
  this.save();
  
  return refreshToken;
};

// Instance method: Convert to JSON (remove sensitive data)
UserSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  return obj;
};

// Static method: Find by email
UserSchema.statics.findByEmail = async function (
  email: string
): Promise<IUser | null> {
  return this.findOne({ email: email.toLowerCase() });
};

// Static method: Find by OAuth
UserSchema.statics.findByOAuth = async function (
  provider: string,
  oauthId: string
): Promise<IUser | null> {
  return this.findOne({ oauthProvider: provider, oauthId });
};

// Static method: Find by credentials (email and password)
UserSchema.statics.findByCredentials = async function (
  email: string,
  password: string
): Promise<IUser | null> {
  const user = await this.findOne({ email: email.toLowerCase() }).select('+password');
  
  if (!user || !user.password) {
    return null;
  }
  
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return null;
  }
  
  return user;
};

// Post-save middleware: Update stats (can be called from other models)
UserSchema.post('save', function () {
  // Stats will be updated via application logic
});

const User = mongoose.model<IUser, IUserModel>('User', UserSchema);

export default User;

