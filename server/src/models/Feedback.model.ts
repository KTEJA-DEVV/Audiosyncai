import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IFeedback extends Document {
  userId: mongoose.Types.ObjectId;
  targetType: 'session' | 'song' | 'element';
  targetId: mongoose.Types.ObjectId;
  content: string;
  type: 'comment' | 'suggestion' | 'question' | 'review';
  parentId?: mongoose.Types.ObjectId; // For threaded comments
  audioUrl?: string; // For voice feedback
  transcription?: string; // For voice feedback
  isProcessed: boolean;
  sentiment?: {
    score: number; // -1 to 1
    label: 'positive' | 'neutral' | 'negative';
  };
  keywords?: string[]; // Extracted keywords from content
  isEdited: boolean;
  isDeleted: boolean;
  reactions: {
    likes: number;
    helpful: number;
  };
  createdAt: Date;
  updatedAt: Date;

  // Instance methods
  edit(newContent: string): Promise<void>;
  softDelete(): Promise<void>;
  addReaction(reactionType: 'likes' | 'helpful'): Promise<void>;
  removeReaction(reactionType: 'likes' | 'helpful'): Promise<void>;
}

export interface IFeedbackModel extends Model<IFeedback> {
  findByTarget(targetType: string, targetId: string): Promise<IFeedback[]>;
  findByUser(userId: string): Promise<IFeedback[]>;
  findThread(parentId: string): Promise<IFeedback[]>;
}

const FeedbackSchema = new Schema<IFeedback, IFeedbackModel>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: ['session', 'song', 'element'],
      required: true,
      index: true,
    },
    targetId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: [2000, 'Feedback content cannot exceed 2000 characters'],
    },
    type: {
      type: String,
      enum: ['comment', 'suggestion', 'question', 'review'],
      default: 'comment',
      index: true,
    },
    parentId: {
      type: Schema.Types.ObjectId,
      ref: 'Feedback',
      index: true,
    },
    audioUrl: {
      type: String,
    },
    transcription: {
      type: String,
      trim: true,
    },
    isProcessed: {
      type: Boolean,
      default: false,
      index: true,
    },
    sentiment: {
      score: {
        type: Number,
        min: -1,
        max: 1,
      },
      label: {
        type: String,
        enum: ['positive', 'neutral', 'negative'],
      },
    },
    keywords: {
      type: [String],
      default: [],
      index: true,
    },
    isEdited: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    reactions: {
      likes: {
        type: Number,
        default: 0,
      },
      helpful: {
        type: Number,
        default: 0,
      },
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

// Indexes
FeedbackSchema.index({ targetType: 1, targetId: 1, createdAt: -1 });
FeedbackSchema.index({ userId: 1, createdAt: -1 });
FeedbackSchema.index({ parentId: 1, createdAt: 1 });
FeedbackSchema.index({ isDeleted: 1, createdAt: -1 });
FeedbackSchema.index({ targetType: 1, targetId: 1, isDeleted: 1, createdAt: -1 });

// Virtual: Reply count
FeedbackSchema.virtual('replyCount', {
  ref: 'Feedback',
  localField: '_id',
  foreignField: 'parentId',
  count: true,
});

// Pre-save middleware: Validate content
FeedbackSchema.pre('save', function (next) {
  if (!this.content || this.content.trim().length === 0) {
    return next(new Error('Feedback content cannot be empty'));
  }
  next();
});

// Post-save middleware: Trigger AI processing queue
FeedbackSchema.post('save', async function (doc: IFeedback) {
  // Only process if not already processed and has content/audio
  if (!doc.isProcessed && (doc.content || doc.audioUrl)) {
    // Trigger AI processing job (this would be handled by a job queue in production)
    // For now, we'll just mark it as needing processing
    // In production, you'd use something like Bull, Agenda, or similar
    try {
      // Example: Queue AI processing job
      // await aiProcessingQueue.add('processFeedback', { feedbackId: doc._id });
      console.log(`Feedback ${doc._id} queued for AI processing`);
    } catch (error) {
      console.error('Error queueing feedback for AI processing:', error);
    }
  }
});

// Instance method: Edit feedback
FeedbackSchema.methods.edit = async function (newContent: string): Promise<void> {
  if (this.isDeleted) {
    throw new Error('Cannot edit deleted feedback');
  }
  
  if (!newContent || newContent.trim().length === 0) {
    throw new Error('Feedback content cannot be empty');
  }
  
  this.content = newContent.trim();
  this.isEdited = true;
  await this.save();
};

// Instance method: Soft delete
FeedbackSchema.methods.softDelete = async function (): Promise<void> {
  if (this.isDeleted) {
    throw new Error('Feedback is already deleted');
  }
  
  this.isDeleted = true;
  this.content = '[deleted]';
  await this.save();
};

// Instance method: Add reaction
FeedbackSchema.methods.addReaction = async function (
  reactionType: 'likes' | 'helpful'
): Promise<void> {
  if (this.isDeleted) {
    throw new Error('Cannot react to deleted feedback');
  }
  
  if (reactionType === 'likes') {
    this.reactions.likes += 1;
  } else if (reactionType === 'helpful') {
    this.reactions.helpful += 1;
  }
  
  await this.save();
};

// Instance method: Remove reaction
FeedbackSchema.methods.removeReaction = async function (
  reactionType: 'likes' | 'helpful'
): Promise<void> {
  if (reactionType === 'likes' && this.reactions.likes > 0) {
    this.reactions.likes -= 1;
  } else if (reactionType === 'helpful' && this.reactions.helpful > 0) {
    this.reactions.helpful -= 1;
  }
  
  await this.save();
};

// Static method: Find by target
FeedbackSchema.statics.findByTarget = async function (
  targetType: string,
  targetId: string
): Promise<IFeedback[]> {
  return this.find({
    targetType,
    targetId,
    isDeleted: false,
    parentId: null, // Only top-level comments
  })
    .populate('userId', 'username avatar')
    .populate({
      path: 'replyCount',
      select: '_id',
    })
    .sort({ createdAt: -1 });
};

// Static method: Find by user
FeedbackSchema.statics.findByUser = async function (
  userId: string
): Promise<IFeedback[]> {
  return this.find({ userId, isDeleted: false })
    .populate('targetId', 'title')
    .sort({ createdAt: -1 });
};

// Static method: Find thread (replies)
FeedbackSchema.statics.findThread = async function (
  parentId: string
): Promise<IFeedback[]> {
  return this.find({ parentId, isDeleted: false })
    .populate('userId', 'username avatar')
    .sort({ createdAt: 1 });
};

const Feedback = mongoose.model<IFeedback, IFeedbackModel>('Feedback', FeedbackSchema);

export default Feedback;

