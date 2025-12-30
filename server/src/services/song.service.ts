import Song, { ISong } from '../models/Song.model';
import { Session } from '../models/Session.model';
import { Element } from '../models/Element.model';
import { Vote } from '../models/Vote.model';
import { generateSongTag } from '../utils/db.utils';

/**
 * Song Service
 * Business logic for song operations
 */

export interface CreateSongData {
  producerId: string;
  sessionId?: string;
  title: string;
  description?: string;
  elementIds: string[];
  audioUrl?: string;
  waveform?: number[];
  duration?: number;
  metadata?: {
    bpm?: number;
    key?: string;
    genre?: string;
    tags?: string[];
  };
}

export interface UpdateSongData {
  title?: string;
  description?: string;
  metadata?: {
    bpm?: number;
    key?: string;
    genre?: string;
    tags?: string[];
    coverArt?: string;
  };
  isPublic?: boolean;
}

/**
 * Create a song from session
 */
export const createSong = async (data: CreateSongData): Promise<ISong> => {
  // Get session if provided
  let session = null;
  if (data.sessionId) {
    session = await Session.findById(data.sessionId);
    if (!session) {
      throw new Error('Session not found');
    }
  }

  // Get elements
  const elements = await Element.find({ _id: { $in: data.elementIds } });
  if (elements.length !== data.elementIds.length) {
    throw new Error('Some elements not found');
  }

  // Calculate vote summary
  let voteSummary = {
    totalVotes: 0,
    averageRating: 0,
    positiveVotes: 0,
    negativeVotes: 0,
    elementBreakdown: [] as Array<{
      elementId: string;
      votes: number;
      averageRating: number;
    }>,
  };

  if (data.sessionId) {
    const votes = await Vote.find({ sessionId: data.sessionId });
    voteSummary.totalVotes = votes.length;

    // Calculate element breakdown
    const elementVoteMap = new Map<string, { total: number; sum: number }>();
    votes.forEach((vote) => {
      const elementId = vote.elementId.toString();
      if (!elementVoteMap.has(elementId)) {
        elementVoteMap.set(elementId, { total: 0, sum: 0 });
      }
      const stats = elementVoteMap.get(elementId)!;
      stats.total++;
      stats.sum += vote.value;
      if (vote.value > 0) voteSummary.positiveVotes++;
      else if (vote.value < 0) voteSummary.negativeVotes++;
    });

    voteSummary.elementBreakdown = Array.from(elementVoteMap.entries()).map(
      ([elementId, stats]) => ({
        elementId,
        votes: stats.total,
        averageRating: stats.total > 0 ? stats.sum / stats.total : 0,
      })
    );

    // Calculate average rating
    if (votes.length > 0) {
      const sum = votes.reduce((acc, vote) => acc + vote.value, 0);
      voteSummary.averageRating = sum / votes.length;
    }
  }

  // Generate song tag
  const tag = await generateSongTag();

  // Create song
  const song = new Song({
    producerId: data.producerId,
    sessionId: data.sessionId,
    title: data.title,
    description: data.description,
    elements: data.elementIds,
    audioUrl: data.audioUrl || '',
    waveform: data.waveform || [],
    duration: data.duration || 0,
    metadata: {
      ...data.metadata,
      tags: data.metadata?.tags || [],
    },
    credits: {
      elements: elements.map((el) => ({
        elementId: el._id,
        producerId: el.producerId,
        title: el.title,
      })),
    },
    voteSummary,
  });

  await song.save();

  // Populate references
  await song.populate('producerId', 'username avatar');
  await song.populate('elements');
  await song.populate('credits.elements.elementId');

  return song;
};

/**
 * Get songs by producer
 */
export const getSongsByProducer = async (
  producerId: string,
  options?: {
    page?: number;
    limit?: number;
    sortBy?: 'newest' | 'oldest' | 'votes' | 'plays';
  }
): Promise<{ songs: ISong[]; total: number; page: number; pages: number }> => {
  const page = options?.page || 1;
  const limit = options?.limit || 20;
  const skip = (page - 1) * limit;

  // Build sort
  let sort: Record<string, 1 | -1> = { createdAt: -1 };
  switch (options?.sortBy) {
    case 'oldest':
      sort = { createdAt: 1 };
      break;
    case 'votes':
      sort = { 'voteSummary.totalVotes': -1 };
      break;
    case 'plays':
      sort = { 'stats.plays': -1 };
      break;
    default:
      sort = { createdAt: -1 };
  }

  const [songs, total] = await Promise.all([
    Song.find({ producerId })
      .populate('producerId', 'username avatar')
      .populate('elements')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Song.countDocuments({ producerId }),
  ]);

  return {
    songs: songs as ISong[],
    total,
    page,
    pages: Math.ceil(total / limit),
  };
};

/**
 * Get single song
 */
export const getSongById = async (songId: string): Promise<ISong | null> => {
  const song = await Song.findById(songId)
    .populate('producerId', 'username avatar')
    .populate('elements')
    .populate('credits.elements.elementId')
    .populate('credits.collaborators', 'username avatar')
    .lean();

  return song as ISong | null;
};

/**
 * Update song
 */
export const updateSong = async (
  songId: string,
  producerId: string,
  data: UpdateSongData
): Promise<ISong> => {
  const song = await Song.findOne({ _id: songId, producerId });
  if (!song) {
    throw new Error('Song not found');
  }

  if (data.title) song.title = data.title;
  if (data.description !== undefined) song.description = data.description;
  if (data.isPublic !== undefined) song.isPublic = data.isPublic;
  if (data.metadata) {
    if (data.metadata.bpm !== undefined) song.metadata.bpm = data.metadata.bpm;
    if (data.metadata.key) song.metadata.key = data.metadata.key;
    if (data.metadata.genre) song.metadata.genre = data.metadata.genre;
    if (data.metadata.tags) song.metadata.tags = data.metadata.tags;
    if (data.metadata.coverArt) song.metadata.coverArt = data.metadata.coverArt;
  }

  await song.save();
  await song.populate('producerId', 'username avatar');
  await song.populate('elements');

  return song;
};

/**
 * Delete song
 */
export const deleteSong = async (songId: string, producerId: string): Promise<void> => {
  const song = await Song.findOne({ _id: songId, producerId });
  if (!song) {
    throw new Error('Song not found');
  }

  await song.deleteOne();
};

/**
 * Search songs
 */
export const searchSongs = async (
  query: string,
  options?: {
    page?: number;
    limit?: number;
    genre?: string;
  }
): Promise<{ songs: ISong[]; total: number; page: number; pages: number }> => {
  const page = options?.page || 1;
  const limit = options?.limit || 20;
  const skip = (page - 1) * limit;

  const searchFilter: any = {
    isPublished: true,
    isPublic: true,
  };

  if (query) {
    searchFilter.$text = { $search: query };
  }

  if (options?.genre) {
    searchFilter['metadata.genre'] = options.genre;
  }

  const [songs, total] = await Promise.all([
    Song.find(searchFilter)
      .populate('producerId', 'username avatar')
      .populate('elements')
      .sort(query ? { score: { $meta: 'textScore' } } : { createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Song.countDocuments(searchFilter),
  ]);

  return {
    songs: songs as ISong[],
    total,
    page,
    pages: Math.ceil(total / limit),
  };
};

/**
 * Increment song stat
 */
export const incrementSongStat = async (
  songId: string,
  stat: 'plays' | 'likes' | 'shares' | 'downloads'
): Promise<void> => {
  await Song.findByIdAndUpdate(songId, {
    $inc: { [`stats.${stat}`]: 1 },
  });
};

export default {
  createSong,
  getSongsByProducer,
  getSongById,
  updateSong,
  deleteSong,
  searchSongs,
  incrementSongStat,
};

