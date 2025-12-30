import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISong extends Document {
  producerId: mongoose.Types.ObjectId;
  sessionId?: mongoose.Types.ObjectId; // Optional reference to original session
  title: string;
  description?: string;
  tag: string; // Unique tag (SYNC-001 format)
  elements: mongoose.Types.ObjectId[]; // Final selected elements
  audioUrl: string; // Final mixed/rendered audio
  waveform?: number[];
  duration: number; // in seconds
  metadata: {
    bpm?: number;
    key?: string;
    genre?: string;
    tags?: string[];
    coverArt?: string;
    cloudinaryPublicId?: string;
  };
  credits: {
    elements: Array<{
      elementId: mongoose.Types.ObjectId;
      producerId: mongoose.Types.ObjectId;
      title: string;
    }>;
    collaborators?: mongoose.Types.ObjectId[];
  };
  stats: {
    plays: number;
    likes: number;
    shares: number;
    downloads: number;
  };
  aiInsights: Array<{
    type: 'recommendation' | 'analysis' | 'trend';
    content: string;
    confidence?: number;
    createdAt: Date;
  }>;
  voteSummary: {
    totalVotes: number;
    averageRating: number;
    positiveVotes: number;
    negativeVotes: number;
    elementBreakdown: Array<{
      elementId: mongoose.Types.ObjectId;
      votes: number;
      averageRating: number;
    }>;
  };
  isPublic: boolean;
  isPublished: boolean;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;

  // Instance methods
  publish(): Promise<void>;
  unpublish(): Promise<void>;
  incrementPlay(): Promise<void>;
  incrementLike(): Promise<void>;
  incrementShare(): Promise<void>;
  incrementDownload(): Promise<void>;
}

export interface ISongModel extends Model<ISong> {
  findByProducer(producerId: string): Promise<ISong[]>;
  findPublished(): Promise<ISong[]>;
  findByGenre(genre: string): Promise<ISong[]>;
  search(query: string): Promise<ISong[]>;
}

const SongSchema = new Schema<ISong, ISongModel>(
  {
    producerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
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
        required: true,
      },
    ],
    audioUrl: {
      type: String,
      required: true,
    },
    waveform: {
      type: [Number],
      default: [],
    },
    duration: {
      type: Number,
      required: true,
      min: [0, 'Duration must be positive'],
    },
    metadata: {
      bpm: {
        type: Number,
        min: [0, 'BPM must be positive'],
        max: [300, 'BPM cannot exceed 300'],
      },
      key: {
        type: String,
        trim: true,
      },
      genre: {
        type: String,
        trim: true,
        index: true,
      },
      tags: {
        type: [String],
        default: [],
        index: true,
      },
      coverArt: {
        type: String,
      },
      cloudinaryPublicId: {
        type: String,
      },
    },
    credits: {
      elements: [
        {
          elementId: {
            type: Schema.Types.ObjectId,
            ref: 'Element',
            required: true,
          },
          producerId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
          },
          title: {
            type: String,
            required: true,
          },
        },
      ],
      collaborators: [
        {
          type: Schema.Types.ObjectId,
          ref: 'User',
        },
      ],
    },
    stats: {
      plays: {
        type: Number,
        default: 0,
      },
      likes: {
        type: Number,
        default: 0,
      },
      shares: {
        type: Number,
        default: 0,
      },
      downloads: {
        type: Number,
        default: 0,
      },
    },
    aiInsights: [
      {
        type: {
          type: String,
          enum: ['recommendation', 'analysis', 'trend'],
          required: true,
        },
        content: {
          type: String,
          required: true,
        },
        confidence: {
          type: Number,
          min: 0,
          max: 1,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    voteSummary: {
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
      positiveVotes: {
        type: Number,
        default: 0,
      },
      negativeVotes: {
        type: Number,
        default: 0,
      },
      elementBreakdown: [
        {
          elementId: {
            type: Schema.Types.ObjectId,
            ref: 'Element',
            required: true,
          },
          votes: {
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
      ],
    },
    isPublic: {
      type: Boolean,
      default: true,
      index: true,
    },
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
    publishedAt: {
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

// Indexes
SongSchema.index({ producerId: 1, createdAt: -1 });
SongSchema.index({ isPublished: 1, isPublic: 1, createdAt: -1 });
SongSchema.index({ 'metadata.genre': 1, isPublished: 1 });
SongSchema.index({ 'metadata.tags': 1 });
SongSchema.index({ title: 'text', description: 'text' });
SongSchema.index({ publishedAt: -1 });
SongSchema.index({ 'stats.plays': -1 });
SongSchema.index({ 'stats.likes': -1 });

// Virtual: Formatted duration
SongSchema.virtual('formattedDuration').get(function () {
  const minutes = Math.floor(this.duration / 60);
  const seconds = Math.floor(this.duration % 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
});

// Virtual: Element count
SongSchema.virtual('elementCount').get(function () {
  return this.elements.length;
});

// Pre-save middleware: Generate unique tag if not present
SongSchema.pre('save', async function (next) {
  if (!this.tag && this.isNew) {
    try {
      const { generateSongTag } = require('../utils/db.utils');
      this.tag = await generateSongTag('SYNC');
    } catch (error: any) {
      return next(error);
    }
  }
  next();
});

// Pre-save middleware: Validate audio URL
SongSchema.pre('save', function (next) {
  if (this.audioUrl && !this.audioUrl.match(/^https?:\/\//)) {
    return next(new Error('Audio URL must be a valid HTTP/HTTPS URL'));
  }
  next();
});

// Instance method: Publish song
SongSchema.methods.publish = async function (): Promise<void> {
  if (this.isPublished) {
    throw new Error('Song is already published');
  }
  
  if (!this.audioUrl) {
    throw new Error('Cannot publish song without audio URL');
  }
  
  this.isPublished = true;
  this.publishedAt = new Date();
  await this.save();
  
  // Update producer stats
  const User = mongoose.model('User');
  await User.findByIdAndUpdate(this.producerId, {
    $inc: { 'stats.songsCreated': 1 },
  });
};

// Instance method: Unpublish song
SongSchema.methods.unpublish = async function (): Promise<void> {
  if (!this.isPublished) {
    throw new Error('Song is not published');
  }
  
  this.isPublished = false;
  await this.save();
  
  // Update producer stats
  const User = mongoose.model('User');
  await User.findByIdAndUpdate(this.producerId, {
    $inc: { 'stats.songsCreated': -1 },
  });
};

// Instance method: Increment play count
SongSchema.methods.incrementPlay = async function (): Promise<void> {
  this.stats.plays += 1;
  await this.save();
};

// Instance method: Increment like count
SongSchema.methods.incrementLike = async function (): Promise<void> {
  this.stats.likes += 1;
  await this.save();
};

// Instance method: Increment share count
SongSchema.methods.incrementShare = async function (): Promise<void> {
  this.stats.shares += 1;
  await this.save();
};

// Instance method: Increment download count
SongSchema.methods.incrementDownload = async function (): Promise<void> {
  this.stats.downloads += 1;
  await this.save();
};

// Static method: Find by producer
SongSchema.statics.findByProducer = async function (
  producerId: string
): Promise<ISong[]> {
  return this.find({ producerId }).sort({ createdAt: -1 });
};

// Static method: Find published songs
SongSchema.statics.findPublished = async function (): Promise<ISong[]> {
  return this.find({ isPublished: true, isPublic: true })
    .populate('producerId', 'username avatar')
    .sort({ publishedAt: -1 })
    .limit(50);
};

// Static method: Find by genre
SongSchema.statics.findByGenre = async function (
  genre: string
): Promise<ISong[]> {
  return this.find({
    'metadata.genre': genre,
    isPublished: true,
    isPublic: true,
  })
    .populate('producerId', 'username avatar')
    .sort({ 'stats.plays': -1, publishedAt: -1 });
};

// Static method: Search songs
SongSchema.statics.search = async function (query: string): Promise<ISong[]> {
  return this.find({
    $text: { $search: query },
    isPublished: true,
    isPublic: true,
  })
    .populate('producerId', 'username avatar')
    .sort({ score: { $meta: 'textScore' } })
    .limit(50);
};

const Song = mongoose.model<ISong, ISongModel>('Song', SongSchema);

export default Song;

