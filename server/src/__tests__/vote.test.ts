import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Vote from '../models/Vote.model';
import Session from '../models/Session.model';
import User from '../models/User.model';
import Element from '../models/Element.model';

describe('Vote Model Tests', () => {
  let mongoServer: MongoMemoryServer;
  let testUser: any;
  let testProducer: any;
  let testSession: any;
  let testElement: any;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    // Clean collections
    await Vote.deleteMany({});
    await Session.deleteMany({});
    await User.deleteMany({});
    await Element.deleteMany({});

    // Create test producer
    testProducer = new User({
      email: 'producer@example.com',
      username: 'producer',
      password: 'hashedpassword',
      role: 'producer',
    });
    await testProducer.save();

    // Create test user
    testUser = new User({
      email: 'user@example.com',
      username: 'user',
      password: 'hashedpassword',
      role: 'listener',
    });
    await testUser.save();

    // Create test element
    testElement = new Element({
      producerId: testProducer._id,
      title: 'Test Element',
      audioUrl: 'https://example.com/audio.mp3',
      duration: 30,
      fileSize: 1000000,
      mimeType: 'audio/mpeg',
    });
    await testElement.save();

    // Create test session
    testSession = new Session({
      producerId: testProducer._id,
      title: 'Test Session',
      elements: [testElement._id],
      status: 'active',
      settings: {
        allowVoting: true,
        allowComments: true,
        maxElements: 20,
        votingDuration: 300,
      },
      stats: {
        totalVotes: 0,
        uniqueVoters: 0,
        averageRating: 0,
        views: 0,
      },
    });
    await testSession.save();
  });

  describe('Vote Creation', () => {
    it('should create a vote with valid data', async () => {
      const vote = new Vote({
        userId: testUser._id,
        elementId: testElement._id,
        sessionId: testSession._id,
        value: 1,
        type: 'upvote',
      });

      await vote.save();

      expect(vote.value).toBe(1);
      expect(vote.userId.toString()).toBe(testUser._id.toString());
      expect(vote.elementId.toString()).toBe(testElement._id.toString());
      expect(vote.sessionId.toString()).toBe(testSession._id.toString());
    });

    it('should reject vote value outside -1 to 1 range', async () => {
      const vote = new Vote({
        userId: testUser._id,
        elementId: testElement._id,
        sessionId: testSession._id,
        value: 2, // Invalid
      });

      await expect(vote.save()).rejects.toThrow();
    });

    it('should prevent duplicate votes from same user for same element', async () => {
      const vote1 = new Vote({
        userId: testUser._id,
        elementId: testElement._id,
        sessionId: testSession._id,
        value: 1,
      });
      await vote1.save();

      const vote2 = new Vote({
        userId: testUser._id,
        elementId: testElement._id,
        sessionId: testSession._id,
        value: -1,
      });

      await expect(vote2.save()).rejects.toThrow();
    });
  });

  describe('Vote Updates', () => {
    it('should update vote value', async () => {
      const vote = new Vote({
        userId: testUser._id,
        elementId: testElement._id,
        sessionId: testSession._id,
        value: 1,
      });
      await vote.save();

      await vote.updateValue(0.5);
      expect(vote.value).toBe(0.5);
    });

    it('should reject invalid vote value update', async () => {
      const vote = new Vote({
        userId: testUser._id,
        elementId: testElement._id,
        sessionId: testSession._id,
        value: 1,
      });
      await vote.save();

      await expect(vote.updateValue(2)).rejects.toThrow();
    });
  });

  describe('Vote Aggregation', () => {
    it('should aggregate votes correctly', async () => {
      // Create multiple votes
      const user2 = new User({
        email: 'user2@example.com',
        username: 'user2',
        password: 'hashedpassword',
        role: 'listener',
      });
      await user2.save();

      await new Vote({
        userId: testUser._id,
        elementId: testElement._id,
        sessionId: testSession._id,
        value: 1,
      }).save();

      await new Vote({
        userId: user2._id,
        elementId: testElement._id,
        sessionId: testSession._id,
        value: 0.5,
      }).save();

      const stats = await Vote.getAggregatedStats(testSession._id.toString());
      expect(stats.length).toBe(1);
      expect(stats[0].elementId.toString()).toBe(testElement._id.toString());
      expect(stats[0].totalVotes).toBe(2);
      expect(stats[0].averageValue).toBeCloseTo(0.75);
    });
  });

  describe('Vote Sentiment', () => {
    it('should classify positive votes correctly', async () => {
      const vote = new Vote({
        userId: testUser._id,
        elementId: testElement._id,
        sessionId: testSession._id,
        value: 0.8,
      });
      await vote.save();

      expect(vote.sentiment).toBe('positive');
    });

    it('should classify negative votes correctly', async () => {
      const vote = new Vote({
        userId: testUser._id,
        elementId: testElement._id,
        sessionId: testSession._id,
        value: -0.8,
      });
      await vote.save();

      expect(vote.sentiment).toBe('negative');
    });

    it('should classify neutral votes correctly', async () => {
      const vote = new Vote({
        userId: testUser._id,
        elementId: testElement._id,
        sessionId: testSession._id,
        value: 0.2,
      });
      await vote.save();

      expect(vote.sentiment).toBe('neutral');
    });
  });
});

