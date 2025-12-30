import mongoose, { Schema, Document, Model } from 'mongoose';
import { generateInviteCode } from '../utils/db.utils';

export interface ISession extends Document {
  producerId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  elements: mongoose.Types.ObjectId[];
  inviteCode: string;
  status: 'waiting' | 'active' | 'paused' | 'ended';
  participants: Array<{
    userId: mongoose.Types.ObjectId;
    joinedAt: Date;
    isActive: boolean;
    votesCount?: number;
  }>;
  isLive: boolean;
  isArchived: boolean;
  currentElementIndex: number;
  settings: {
    allowVoting: boolean;
    allowComments: boolean;
    maxElements: number;
    votingDuration: number; // in seconds
  };
  stats: {
    totalVotes: number;
    uniqueVoters: number;
    averageRating: number;
    views: number;
  };
  startedAt?: Date;
  endedAt?: Date;
  createdAt: Date;
  updatedAt: Date;

  // Instance methods
  addElement(elementId: mongoose.Types.ObjectId): Promise<void>;
  removeElement(elementId: mongoose.Types.ObjectId): Promise<void>;
  startSession(): Promise<void>;
  endSession(): Promise<void>;
  getCurrentElement(): Promise<mongoose.Types.ObjectId | null>;
  updateStats(): Promise<void>;
  addParticipant(userId: mongoose.Types.ObjectId): Promise<void>;
  removeParticipant(userId: mongoose.Types.ObjectId): Promise<void>;
  updateStatus(status: 'waiting' | 'active' | 'paused' | 'ended'): Promise<void>;
}

export interface ISessionModel extends Model<ISession> {
  findByProducer(producerId: string): Promise<ISession[]>;
  findLiveSessions(): Promise<ISession[]>;
  findPublicSessions(): Promise<ISession[]>;
  findByInviteCode(inviteCode: string): Promise<ISession | null>;
}

const SessionSchema = new Schema<ISession, ISessionModel>(
  {
    producerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
      index: 'text',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    elements: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Element',
      },
    ],
    inviteCode: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
      uppercase: true,
      trim: true,
    },
    isLive: {
      type: Boolean,
      default: false,
      index: true,
    },
    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },
    currentElementIndex: {
      type: Number,
      default: 0,
      min: [0, 'Current element index must be non-negative'],
    },
    status: {
      type: String,
      enum: ['waiting', 'active', 'paused', 'ended'],
      default: 'waiting',
      index: true,
    },
    participants: [
      {
        userId: {
          type: Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        joinedAt: {
          type: Date,
          default: Date.now,
        },
        isActive: {
          type: Boolean,
          default: true,
        },
        votesCount: {
          type: Number,
          default: 0,
        },
      },
    ],
    settings: {
      allowVoting: {
        type: Boolean,
        default: true,
      },
      allowComments: {
        type: Boolean,
        default: true,
      },
      allowAnonymous: {
        type: Boolean,
        default: false,
      },
      maxParticipants: {
        type: Number,
        default: 100,
        min: [1, 'Max participants must be at least 1'],
        max: [1000, 'Max participants cannot exceed 1000'],
      },
      maxElements: {
        type: Number,
        default: 20,
        min: [1, 'Max elements must be at least 1'],
        max: [50, 'Max elements cannot exceed 50'],
      },
      votingDuration: {
        type: Number,
        default: 300, // 5 minutes
        min: [30, 'Voting duration must be at least 30 seconds'],
        max: [3600, 'Voting duration cannot exceed 1 hour'],
      },
    },
    stats: {
      totalVotes: {
        type: Number,
        default: 0,
      },
      uniqueVoters: {
        type: Number,
        default: 0,
      },
      averageRating: {
        type: Number,
        default: 0,
        min: 0,
        max: 1,
      },
      views: {
        type: Number,
        default: 0,
      },
    },
    startedAt: {
      type: Date,
    },
    endedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function (doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
    },
  }
);

// Indexes for performance
SessionSchema.index({ producerId: 1, createdAt: -1 }); // For listing producer sessions
SessionSchema.index({ producerId: 1, isLive: 1 }); // Compound index for producer active sessions
SessionSchema.index({ isLive: 1, createdAt: -1 }); // For active sessions
SessionSchema.index({ isArchived: 1, createdAt: -1 }); // For archived sessions
SessionSchema.index({ title: 'text', description: 'text' }); // Text search
SessionSchema.index({ createdAt: -1 }); // General sorting
SessionSchema.index({ 'stats.averageRating': -1 }); // Rating sorting
SessionSchema.index({ isLive: 1, isArchived: 1, createdAt: -1 }); // Compound for filtering
SessionSchema.index({ inviteCode: 1 }, { unique: true, sparse: true }); // Invite code lookup

// Virtual: Element count
SessionSchema.virtual('elementCount').get(function () {
  return this.elements.length;
});

// Virtual: Duration (if session has ended)
SessionSchema.virtual('duration').get(function () {
  if (this.startedAt && this.endedAt) {
    return Math.floor((this.endedAt.getTime() - this.startedAt.getTime()) / 1000);
  }
  if (this.startedAt && this.isLive) {
    return Math.floor((Date.now() - this.startedAt.getTime()) / 1000);
  }
  return null;
});

// Virtual: Active participant count
SessionSchema.virtual('activeParticipantCount').get(function () {
  return this.participants.filter((p: any) => p.isActive).length;
});

// Pre-save middleware: Generate invite code if not present
SessionSchema.pre('save', async function (next) {
  if (!this.inviteCode && this.isNew) {
    try {
      this.inviteCode = await generateInviteCode();
    } catch (error: any) {
      return next(error);
    }
  }
  next();
});

// Pre-save middleware: Validate currentElementIndex
SessionSchema.pre('save', function (next) {
  if (this.currentElementIndex >= this.elements.length) {
    this.currentElementIndex = Math.max(0, this.elements.length - 1);
  }
  next();
});

// Pre-save middleware: Validate max elements
SessionSchema.pre('save', function (next) {
  if (this.elements.length > this.settings.maxElements) {
    return next(new Error(`Cannot exceed ${this.settings.maxElements} elements`));
  }
  next();
});

// Instance method: Add element
SessionSchema.methods.addElement = async function (
  elementId: mongoose.Types.ObjectId
): Promise<void> {
  if (this.elements.length >= this.settings.maxElements) {
    throw new Error(`Cannot exceed ${this.settings.maxElements} elements`);
  }
  
  if (!this.elements.includes(elementId)) {
    this.elements.push(elementId);
    await this.save();
    
    // Increment element usage
    const Element = mongoose.model('Element');
    const element = await Element.findById(elementId);
    if (element) {
      await element.incrementUsage();
    }
  }
};

// Instance method: Remove element
SessionSchema.methods.removeElement = async function (
  elementId: mongoose.Types.ObjectId
): Promise<void> {
  this.elements = this.elements.filter(
    (id) => id.toString() !== elementId.toString()
  );
  
  // Adjust currentElementIndex if needed
  if (this.currentElementIndex >= this.elements.length) {
    this.currentElementIndex = Math.max(0, this.elements.length - 1);
  }
  
  await this.save();
};

// Instance method: Start session
SessionSchema.methods.startSession = async function (): Promise<void> {
  if (this.isLive || this.status === 'active') {
    throw new Error('Session is already live');
  }
  
  if (this.elements.length === 0) {
    throw new Error('Cannot start session without elements');
  }
  
  await this.updateStatus('active');
  this.currentElementIndex = 0;
  await this.save();
};

// Instance method: End session
SessionSchema.methods.endSession = async function (): Promise<void> {
  if (!this.isLive && this.status !== 'active') {
    throw new Error('Session is not live');
  }
  
  await this.updateStatus('ended');
  await this.updateStats();
};

// Instance method: Get current element
SessionSchema.methods.getCurrentElement = async function (): Promise<mongoose.Types.ObjectId | null> {
  if (this.elements.length === 0) {
    return null;
  }
  
  const index = Math.min(this.currentElementIndex, this.elements.length - 1);
  return this.elements[index] || null;
};

// Instance method: Update stats
SessionSchema.methods.updateStats = async function (): Promise<void> {
  const Vote = mongoose.model('Vote');
  const votes = await Vote.find({ sessionId: this._id });
  
  if (votes.length > 0) {
    const uniqueVoters = new Set(votes.map((v) => v.userId.toString()));
    const sumRatings = votes.reduce((sum, vote) => sum + vote.value, 0);
    const averageRating = (sumRatings / votes.length + 1) / 2; // Normalize -1 to 1 to 0 to 1
    
    this.stats.totalVotes = votes.length;
    this.stats.uniqueVoters = uniqueVoters.size;
    this.stats.averageRating = Math.max(0, Math.min(1, averageRating));
  } else {
    this.stats.totalVotes = 0;
    this.stats.uniqueVoters = 0;
    this.stats.averageRating = 0;
  }
  
  await this.save();
};

// Instance method: Add participant
SessionSchema.methods.addParticipant = async function (
  userId: mongoose.Types.ObjectId
): Promise<void> {
  // Check max participants
  const activeCount = this.participants.filter((p: any) => p.isActive).length;
  if (activeCount >= this.settings.maxParticipants) {
    throw new Error('Maximum participants reached');
  }
  
  const existingIndex = this.participants.findIndex(
    (p: any) => p.userId.toString() === userId.toString()
  );
  
  if (existingIndex >= 0) {
    // Update existing participant
    this.participants[existingIndex].isActive = true;
    this.participants[existingIndex].joinedAt = new Date();
    this.participants[existingIndex].votesCount = this.participants[existingIndex].votesCount || 0;
  } else {
    // Add new participant
    this.participants.push({
      userId,
      joinedAt: new Date(),
      isActive: true,
      votesCount: 0,
    });
  }
  
  await this.save();
};

// Instance method: Remove participant
SessionSchema.methods.removeParticipant = async function (
  userId: mongoose.Types.ObjectId
): Promise<void> {
  const index = this.participants.findIndex(
    (p: any) => p.userId.toString() === userId.toString()
  );
  
  if (index >= 0) {
    this.participants[index].isActive = false;
    await this.save();
  }
};

// Static method: Find by producer
SessionSchema.statics.findByProducer = async function (
  producerId: string
): Promise<ISession[]> {
  return this.find({ producerId, isArchived: false }).sort({ createdAt: -1 });
};

// Static method: Find live sessions
SessionSchema.statics.findLiveSessions = async function (): Promise<ISession[]> {
  return this.find({ isLive: true, isArchived: false })
    .populate('producerId', 'username avatar')
    .sort({ startedAt: -1 });
};

// Static method: Find public sessions
SessionSchema.statics.findPublicSessions = async function (): Promise<ISession[]> {
  return this.find({ isArchived: false })
    .populate('producerId', 'username avatar')
    .sort({ 'stats.averageRating': -1, createdAt: -1 })
    .limit(50);
};

// Static method: Find by invite code
SessionSchema.statics.findByInviteCode = async function (
  inviteCode: string
): Promise<ISession | null> {
  return this.findOne({ inviteCode: inviteCode.toUpperCase() });
};

// Post-save middleware: Update producer stats
SessionSchema.post('save', async function (doc) {
  if (doc.isNew) {
    const User = mongoose.model('User');
    await User.findByIdAndUpdate(doc.producerId, {
      $inc: { 'stats.sessionsCreated': 1 },
    });
  }
});

// Post-remove middleware: Update producer stats
SessionSchema.post('findOneAndDelete', async function (doc) {
  if (doc) {
    const User = mongoose.model('User');
    await User.findByIdAndUpdate(doc.producerId, {
      $inc: { 'stats.sessionsCreated': -1 },
    });
  }
});

const Session = mongoose.model<ISession, ISessionModel>('Session', SessionSchema);

export default Session;

