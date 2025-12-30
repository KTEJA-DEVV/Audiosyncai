import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IVote extends Document {
  userId: mongoose.Types.ObjectId;
  elementId: mongoose.Types.ObjectId; // Reference to Element (renamed from soundId)
  sessionId: mongoose.Types.ObjectId;
  type?: 'upvote' | 'downvote'; // Vote type (optional, can use value instead)
  round?: number; // Voting round number
  value: number; // -1 (dislike) to 1 (like), can be fractional
  comment?: string;
  createdAt: Date;
  updatedAt: Date;

  // Instance methods
  updateValue(newValue: number): Promise<void>;
}

export interface IVoteModel extends Model<IVote> {
  findBySession(sessionId: string): Promise<IVote[]>;
  findByElement(elementId: string): Promise<IVote[]>;
  findByUser(userId: string): Promise<IVote[]>;
  getVotesBySession(sessionId: string): Promise<IVote[]>;
  getUserVotes(userId: string, sessionId?: string): Promise<IVote[]>;
  getAggregatedVotes(sessionId: string): Promise<any>;
  getAggregatedStats(sessionId: string): Promise<any>;
  getElementStats(elementId: string): Promise<any>;
}

const VoteSchema = new Schema<IVote, IVoteModel>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    elementId: {
      type: Schema.Types.ObjectId,
      ref: 'Element',
      required: true,
      index: true,
    },
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['upvote', 'downvote'],
    },
    round: {
      type: Number,
      default: 1,
      min: [1, 'Round must be at least 1'],
    },
    value: {
      type: Number,
      required: true,
      min: [-1, 'Vote value must be between -1 and 1'],
      max: [1, 'Vote value must be between -1 and 1'],
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [500, 'Comment cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function (_doc: any, ret: any) {
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
    },
  }
);

// Compound indexes for performance
VoteSchema.index({ sessionId: 1, userId: 1, elementId: 1 }, { unique: true }); // Prevent duplicate votes per session
VoteSchema.index({ userId: 1, elementId: 1 }, { unique: true }); // Prevent duplicate votes (legacy)
VoteSchema.index({ sessionId: 1, elementId: 1 }); // For session element votes
VoteSchema.index({ sessionId: 1, userId: 1 }); // For user votes in session
VoteSchema.index({ sessionId: 1, round: 1 }); // For votes by round
VoteSchema.index({ sessionId: 1, createdAt: -1 }); // For session vote history
VoteSchema.index({ elementId: 1, createdAt: -1 }); // For element vote history
VoteSchema.index({ userId: 1, createdAt: -1 }); // For user vote history

// Virtual: Vote sentiment
VoteSchema.virtual('sentiment').get(function (this: IVote) {
  if (this.value > 0.3) return 'positive';
  if (this.value < -0.3) return 'negative';
  return 'neutral';
});

// Pre-save middleware: Validate vote value
VoteSchema.pre('save', function (this: IVote, next: (err?: Error) => void) {
  if (this.value < -1 || this.value > 1) {
    return next(new Error('Vote value must be between -1 and 1'));
  }
  next();
});

// Instance method: Update vote value
VoteSchema.methods.updateValue = async function (newValue: number): Promise<void> {
  if (newValue < -1 || newValue > 1) {
    throw new Error('Vote value must be between -1 and 1');
  }
  
  this.value = newValue;
  await this.save();
  
  // Update related stats
  const Element = mongoose.model('Element');
  const Session = mongoose.model('Session');
  
  const element = await Element.findById(this.elementId);
  if (element) {
    await element.updateStats();
  }
  
  const session = await Session.findById(this.sessionId);
  if (session) {
    await session.updateStats();
  }
};

// Static method: Find by session
VoteSchema.statics.findBySession = async function (
  sessionId: string
): Promise<IVote[]> {
  return this.find({ sessionId })
    .populate('userId', 'username avatar')
    .populate('elementId', 'title duration')
    .sort({ createdAt: -1 });
};

// Static method: Find by element
VoteSchema.statics.findByElement = async function (
  elementId: string
): Promise<IVote[]> {
  return this.find({ elementId })
    .populate('userId', 'username avatar')
    .sort({ createdAt: -1 });
};

// Static method: Find by user
VoteSchema.statics.findByUser = async function (
  userId: string
): Promise<IVote[]> {
  return this.find({ userId })
    .populate('elementId', 'title duration')
    .populate('sessionId', 'title')
    .sort({ createdAt: -1 });
};

// Static method: Get votes by session (alias for findBySession)
VoteSchema.statics.getVotesBySession = async function (
  sessionId: string
): Promise<IVote[]> {
  return this.findBySession(sessionId);
};

// Static method: Get user votes
VoteSchema.statics.getUserVotes = async function (
  userId: string,
  sessionId?: string
): Promise<IVote[]> {
  const query: any = { userId };
  if (sessionId) {
    query.sessionId = sessionId;
  }
  return this.find(query)
    .populate('elementId', 'title duration')
    .populate('sessionId', 'title')
    .sort({ createdAt: -1 });
};

// Static method: Get aggregated votes (alias for getAggregatedStats)
VoteSchema.statics.getAggregatedVotes = async function (
  sessionId: string
): Promise<any> {
  return this.getAggregatedStats(sessionId);
};

// Static method: Get aggregated stats for session
VoteSchema.statics.getAggregatedStats = async function (
  sessionId: string
): Promise<any> {
  const stats = await this.aggregate([
    { $match: { sessionId: new mongoose.Types.ObjectId(sessionId) } },
    {
      $group: {
        _id: '$elementId',
        totalVotes: { $sum: 1 },
        averageValue: { $avg: '$value' },
        positiveVotes: {
          $sum: { $cond: [{ $gt: ['$value', 0.3] }, 1, 0] },
        },
        negativeVotes: {
          $sum: { $cond: [{ $lt: ['$value', -0.3] }, 1, 0] },
        },
        uniqueVoters: { $addToSet: '$userId' },
      },
    },
    {
      $project: {
        elementId: '$_id',
        totalVotes: 1,
        averageValue: 1,
        positiveVotes: 1,
        negativeVotes: 1,
        uniqueVoters: { $size: '$uniqueVoters' },
      },
    },
  ]);
  
  return stats;
};

// Static method: Get stats for element
VoteSchema.statics.getElementStats = async function (
  elementId: string
): Promise<any> {
  const stats = await this.aggregate([
    { $match: { elementId: new mongoose.Types.ObjectId(elementId) } },
    {
      $group: {
        _id: null,
        totalVotes: { $sum: 1 },
        averageValue: { $avg: '$value' },
        positiveVotes: {
          $sum: { $cond: [{ $gt: ['$value', 0.3] }, 1, 0] },
        },
        negativeVotes: {
          $sum: { $cond: [{ $lt: ['$value', -0.3] }, 1, 0] },
        },
        uniqueVoters: { $addToSet: '$userId' },
      },
    },
    {
      $project: {
        _id: 0,
        totalVotes: 1,
        averageValue: 1,
        positiveVotes: 1,
        negativeVotes: 1,
        uniqueVoters: { $size: '$uniqueVoters' },
      },
    },
  ]);
  
  return stats[0] || {
    totalVotes: 0,
    averageValue: 0,
    positiveVotes: 0,
    negativeVotes: 0,
    uniqueVoters: 0,
  };
};

// Post-save middleware: Update user stats and element vote counts
VoteSchema.post('save', async function (doc: IVote) {
  if ((doc as any).isNew) {
    const User = mongoose.model('User');
    await User.findByIdAndUpdate(doc.userId, {
      $inc: { 'stats.votesCast': 1 },
    });
    
    // Update element and session stats
    const Element = mongoose.model('Element');
    const Session = mongoose.model('Session');
    
    const element = await Element.findById(doc.elementId);
    if (element) {
      // Increment vote count based on type
      if (doc.type === 'upvote' || doc.value > 0) {
        await element.incrementVote('up');
      } else if (doc.type === 'downvote' || doc.value < 0) {
        await element.incrementVote('down');
      }
      await element.updateStats();
    }
    
    const session = await Session.findById(doc.sessionId);
    if (session) {
      await session.updateStats();
      
      // Update participant vote count
      const participant = session.participants.find(
        (p: any) => p.userId.toString() === doc.userId.toString()
      );
      if (participant) {
        participant.votesCount = (participant.votesCount || 0) + 1;
        await session.save();
      }
    }
  }
});

// Post-remove middleware: Update user stats
VoteSchema.post('findOneAndDelete', async function (doc: IVote) {
  if (doc) {
    const User = mongoose.model('User');
    await User.findByIdAndUpdate(doc.userId, {
      $inc: { 'stats.votesCast': -1 },
    });
    
    // Update element and session stats
    const Element = mongoose.model('Element');
    const Session = mongoose.model('Session');
    
    const element = await Element.findById(doc.elementId);
    if (element) {
      await element.updateStats();
    }
    
    const session = await Session.findById(doc.sessionId);
    if (session) {
      await session.updateStats();
    }
  }
});

const Vote = mongoose.model<IVote, IVoteModel>('Vote', VoteSchema);

export default Vote;

