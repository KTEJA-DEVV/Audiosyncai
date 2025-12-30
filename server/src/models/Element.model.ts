import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IElement extends Document {
  producerId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  audioUrl: string;
  waveform?: number[];
  duration: number; // in seconds
  fileSize: number; // in bytes
  mimeType: string;
  tags?: string[];
  category?: 'beat' | 'melody' | 'bass' | 'vocal' | 'fx' | 'other';
  bpm?: number;
  key?: string;
  isPublic: boolean;
  isArchived: boolean;
  metadata: {
    originalFileName?: string;
    cloudinaryPublicId?: string;
    transcription?: string;
    aiTags?: string[];
  };
  stats: {
    timesUsed: number;
    totalVotes: number;
    averageRating: number;
  };
  createdAt: Date;
  updatedAt: Date;

  // Instance methods
  incrementUsage(): Promise<void>;
  updateStats(): Promise<void>;
  incrementVote(type: 'up' | 'down'): Promise<void>;
  decrementVote(type: 'up' | 'down'): Promise<void>;
}

export interface IElementModel extends Model<IElement> {
  findByProducer(producerId: string): Promise<IElement[]>;
  findByCategory(category: string): Promise<IElement[]>;
  search(query: string): Promise<IElement[]>;
  getWinningElements(sessionId: string, limit?: number): Promise<IElement[]>;
}

const ElementSchema = new Schema<IElement, IElementModel>(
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
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    audioUrl: {
      type: String,
      required: true,
    },
    waveform: {
      type: [Number],
      default: [],
    },
    waveformData: {
      type: [Number],
      default: [],
    },
    duration: {
      type: Number,
      required: true,
      min: [0, 'Duration must be positive'],
    },
    fileSize: {
      type: Number,
      required: true,
      min: [0, 'File size must be positive'],
    },
    mimeType: {
      type: String,
      required: true,
      default: 'audio/mpeg',
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    category: {
      type: String,
      enum: ['beat', 'melody', 'bass', 'vocal', 'fx', 'other'],
      default: 'other',
      index: true,
    },
    bpm: {
      type: Number,
      min: [0, 'BPM must be positive'],
      max: [300, 'BPM cannot exceed 300'],
    },
    key: {
      type: String,
      trim: true,
    },
    isPublic: {
      type: Boolean,
      default: true,
      index: true,
    },
    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },
    metadata: {
      originalFileName: {
        type: String,
      },
      cloudinaryPublicId: {
        type: String,
      },
      transcription: {
        type: String,
      },
      aiTags: {
        type: [String],
        default: [],
      },
    },
    audioPublicId: {
      type: String,
      // Cloudinary public ID for audio file deletion
    },
    stats: {
      timesUsed: {
        type: Number,
        default: 0,
      },
      totalVotes: {
        type: Number,
        default: 0,
      },
      averageRating: {
        type: Number,
        default: 0,
        min: 0,
        max: 1,
      },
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

// Indexes for performance
ElementSchema.index({ producerId: 1, createdAt: -1 }); // For listing producer elements
ElementSchema.index({ session: 1, type: 1 }); // For session elements by type (if session field exists)
ElementSchema.index({ category: 1, isPublic: 1, isArchived: 1 }); // For category filtering
ElementSchema.index({ tags: 1 }); // For tag filtering
ElementSchema.index({ title: 'text', description: 'text', 'metadata.transcription': 'text' }); // Text search
ElementSchema.index({ createdAt: -1 }); // General sorting
ElementSchema.index({ 'stats.averageRating': -1 }); // Rating sorting
ElementSchema.index({ isPublic: 1, isArchived: 1, createdAt: -1 }); // Compound for filtering

// Virtual: Formatted duration
ElementSchema.virtual('formattedDuration').get(function (this: IElement) {
  const minutes = Math.floor(this.duration / 60);
  const seconds = Math.floor(this.duration % 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
});

// Virtual: Formatted file size
ElementSchema.virtual('formattedFileSize').get(function (this: IElement) {
  const kb = this.fileSize / 1024;
  if (kb < 1024) return `${kb.toFixed(2)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
});

// Pre-save middleware: Validate audio URL
ElementSchema.pre('save', function (this: IElement, next: (err?: Error) => void) {
  if (this.audioUrl && !this.audioUrl.match(/^https?:\/\//)) {
    return next(new Error('Audio URL must be a valid HTTP/HTTPS URL'));
  }
  next();
});

// Pre-remove middleware: Delete from Cloudinary
ElementSchema.pre('findOneAndDelete', async function (this: any) {
  const element = await this.model.findOne(this.getQuery());
  if (element && (element.audioPublicId || element.metadata?.cloudinaryPublicId)) {
    try {
      const { v2: cloudinary } = require('../config/cloudinary');
      const publicId = element.audioPublicId || element.metadata.cloudinaryPublicId;
      if (publicId) {
        await cloudinary.uploader.destroy(publicId, {
          resource_type: 'video', // Cloudinary treats audio as video
        });
      }
    } catch (error) {
      console.error('Error deleting audio from Cloudinary:', error);
      // Don't throw - allow deletion to proceed even if Cloudinary deletion fails
    }
  }
});

// Instance method: Increment usage count
ElementSchema.methods.incrementUsage = async function (): Promise<void> {
  this.stats.timesUsed += 1;
  await this.save();
};

// Instance method: Update stats from votes
ElementSchema.methods.updateStats = async function (): Promise<void> {
  const Vote = mongoose.model('Vote');
  const votes = await Vote.find({ elementId: this._id });
  
  if (votes.length > 0) {
    const totalVotes = votes.length;
    const sumRatings = votes.reduce((sum: number, vote: any) => sum + vote.value, 0);
    const averageRating = (sumRatings / totalVotes + 1) / 2; // Normalize -1 to 1 to 0 to 1
    
    this.stats.totalVotes = totalVotes;
    this.stats.averageRating = Math.max(0, Math.min(1, averageRating));
  } else {
    this.stats.totalVotes = 0;
    this.stats.averageRating = 0;
  }
  
  await this.save();
};

// Instance method: Increment vote count
ElementSchema.methods.incrementVote = async function (
  type: 'up' | 'down'
): Promise<void> {
  // This is a simplified version - actual vote tracking is done via Vote model
  // This method can be used for quick increments without full recalculation
  this.stats.totalVotes += 1;
  await this.save();
  
  // Also update stats properly
  await this.updateStats();
};

// Instance method: Decrement vote count
ElementSchema.methods.decrementVote = async function (
  type: 'up' | 'down'
): Promise<void> {
  // This is a simplified version - actual vote tracking is done via Vote model
  if (this.stats.totalVotes > 0) {
    this.stats.totalVotes -= 1;
    await this.save();
  }
  
  // Also update stats properly
  await this.updateStats();
};

// Static method: Find by producer
ElementSchema.statics.findByProducer = async function (
  producerId: string
): Promise<IElement[]> {
  return this.find({ producerId, isArchived: false }).sort({ createdAt: -1 });
};

// Static method: Find by category
ElementSchema.statics.findByCategory = async function (
  category: string
): Promise<IElement[]> {
  return this.find({ category, isPublic: true, isArchived: false }).sort({
    'stats.averageRating': -1,
    createdAt: -1,
  });
};

// Static method: Search elements
ElementSchema.statics.search = async function (
  query: string
): Promise<IElement[]> {
  return this.find({
    $text: { $search: query },
    isPublic: true,
    isArchived: false,
  })
    .sort({ score: { $meta: 'textScore' } })
    .limit(50);
};

// Static method: Get winning elements for a session
ElementSchema.statics.getWinningElements = async function (
  sessionId: string,
  limit: number = 10
): Promise<IElement[]> {
  const Vote = mongoose.model('Vote');
  
  // Get vote stats for elements in this session
  const voteStats = await Vote.aggregate([
    {
      $match: { sessionId: new mongoose.Types.ObjectId(sessionId) },
    },
    {
      $group: {
        _id: '$elementId',
        totalVotes: { $sum: 1 },
        averageValue: { $avg: '$value' },
        positiveVotes: {
          $sum: { $cond: [{ $gt: ['$value', 0.3] }, 1, 0] },
        },
      },
    },
    {
      $sort: { averageValue: -1, totalVotes: -1 },
    },
    {
      $limit: limit,
    },
  ]);
  
  const elementIds = voteStats.map((stat) => stat._id);
  
  // Fetch elements and return in order
  const elements = await this.find({ _id: { $in: elementIds } });
  
  // Sort by vote stats order
  return elements.sort((a, b) => {
    const aIndex = elementIds.findIndex((id) => id.toString() === a._id.toString());
    const bIndex = elementIds.findIndex((id) => id.toString() === b._id.toString());
    return aIndex - bIndex;
  });
};

// Post-save middleware: Update producer stats
ElementSchema.post('save', async function (doc: IElement) {
  if ((doc as any).isNew) {
    const User = mongoose.model('User');
    await User.findByIdAndUpdate(doc.producerId, {
      $inc: { 'stats.elementsUploaded': 1 },
    });
  }
});

// Post-remove middleware: Update producer stats
ElementSchema.post('findOneAndDelete', async function (doc: IElement) {
  if (doc) {
    const User = mongoose.model('User');
    await User.findByIdAndUpdate(doc.producerId, {
      $inc: { 'stats.elementsUploaded': -1 },
    });
  }
});

const Element = mongoose.model<IElement, IElementModel>('Element', ElementSchema);

export default Element;

