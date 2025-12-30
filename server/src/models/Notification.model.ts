import mongoose, { Schema, Document, Model } from 'mongoose';
import { IUser } from './User.model';

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  type:
    | 'session_started'
    | 'session_ended'
    | 'new_vote'
    | 'new_comment'
    | 'song_published'
    | 'element_used'
    | 'collaboration_request'
    | 'system';
  title: string;
  message: string;
  link?: string;
  metadata?: {
    sessionId?: mongoose.Types.ObjectId;
    songId?: mongoose.Types.ObjectId;
    elementId?: mongoose.Types.ObjectId;
    userId?: mongoose.Types.ObjectId;
    [key: string]: any;
  };
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
  updatedAt: Date;

  // Instance methods
  markAsRead(): Promise<void>;
  markAsUnread(): Promise<void>;
}

export interface INotificationModel extends Model<INotification> {
  findByUser(userId: string, options?: { unreadOnly?: boolean }): Promise<INotification[]>;
  markAllAsRead(userId: string): Promise<void>;
  getUnreadCount(userId: string): Promise<number>;
  createNotification(data: {
    userId: string;
    type: string;
    title: string;
    message: string;
    link?: string;
    metadata?: any;
  }): Promise<INotification>;
}

const NotificationSchema = new Schema<INotification, INotificationModel>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        'session_started',
        'session_ended',
        'new_vote',
        'new_comment',
        'song_published',
        'element_used',
        'collaboration_request',
        'system',
      ],
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: [500, 'Message cannot exceed 500 characters'],
    },
    link: {
      type: String,
      trim: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    readAt: {
      type: Date,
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

// Indexes
NotificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
NotificationSchema.index({ userId: 1, type: 1, createdAt: -1 });
NotificationSchema.index({ createdAt: -1 });
NotificationSchema.index({ isRead: 1, createdAt: -1 });

// Virtual: Age (time since creation)
NotificationSchema.virtual('age').get(function (this: INotification) {
  const now = Date.now();
  const created = this.createdAt.getTime();
  const diff = now - created;
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return `${seconds}s ago`;
});

// Pre-save middleware: Validate link
NotificationSchema.pre('save', function (this: INotification, next: (err?: Error) => void) {
  if (this.link && !this.link.match(/^(\/|https?:\/\/)/)) {
    return next(new Error('Link must be a valid URL or path'));
  }
  next();
});

// Instance method: Mark as read
NotificationSchema.methods.markAsRead = async function (): Promise<void> {
  if (this.isRead) {
    return;
  }
  
  this.isRead = true;
  this.readAt = new Date();
  await this.save();
};

// Instance method: Mark as unread
NotificationSchema.methods.markAsUnread = async function (): Promise<void> {
  if (!this.isRead) {
    return;
  }
  
  this.isRead = false;
  this.readAt = undefined;
  await this.save();
};

// Static method: Find by user
NotificationSchema.statics.findByUser = async function (
  userId: string,
  options?: { unreadOnly?: boolean }
): Promise<INotification[]> {
  const query: { userId: string; isRead?: boolean } = { userId };
  
  if (options?.unreadOnly) {
    query.isRead = false;
  }
  
  return this.find(query)
    .populate('metadata.userId', 'username avatar')
    .sort({ createdAt: -1 })
    .limit(50);
};

// Static method: Mark all as read
NotificationSchema.statics.markAllAsRead = async function (
  userId: string
): Promise<void> {
  await this.updateMany(
    { userId, isRead: false },
    { isRead: true, readAt: new Date() }
  );
};

// Static method: Get unread count
NotificationSchema.statics.getUnreadCount = async function (
  userId: string
): Promise<number> {
  return this.countDocuments({ userId, isRead: false });
};

// Static method: Create notification
NotificationSchema.statics.createNotification = async function (data: {
  userId: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  metadata?: any;
}): Promise<INotification> {
  // Check user preferences before creating notification
  const User = mongoose.model<IUser>('User');
  const user = await User.findById(data.userId);
  
  if (!user) {
    throw new Error('User not found');
  }
  
  // Check if user wants this type of notification
  // (This is a simplified check - you might want more granular control)
  if (!user.preferences?.notifications?.push) {
    // Still create but mark as read if user has disabled notifications
    const notification = await this.create({
      ...data,
      isRead: true,
    });
    return notification;
  }
  
  const notification = await this.create(data);
  return notification;
};

// Post-save middleware: Cleanup old notifications (optional)
NotificationSchema.post('save', async function (this: INotification) {
  // Keep only last 100 notifications per user
  const Notification = mongoose.model<INotification>('Notification');
  const count = await Notification.countDocuments({ userId: this.userId });
  
  if (count > 100) {
    const oldest = await Notification.find({ userId: this.userId })
      .sort({ createdAt: 1 })
      .limit(count - 100)
      .select('_id');
    
    await Notification.deleteMany({
      _id: { $in: oldest.map((n: any) => n._id) },
    });
  }
});

const Notification = mongoose.model<INotification, INotificationModel>(
  'Notification',
  NotificationSchema
);

export default Notification;

