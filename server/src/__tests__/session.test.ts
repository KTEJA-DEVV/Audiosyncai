import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Session from '../models/Session.model';
import User from '../models/User.model';
import Element from '../models/Element.model';

describe('Session Model Tests', () => {
  let mongoServer: MongoMemoryServer;
  let testUser: any;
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
    await Session.deleteMany({});
    await User.deleteMany({});
    await Element.deleteMany({});

    // Create test user
    testUser = new User({
      email: 'test@example.com',
      username: 'testuser',
      password: 'hashedpassword',
      role: 'producer',
    });
    await testUser.save();

    // Create test element
    testElement = new Element({
      producerId: testUser._id,
      title: 'Test Element',
      audioUrl: 'https://example.com/audio.mp3',
      duration: 30,
      fileSize: 1000000,
      mimeType: 'audio/mpeg',
    });
    await testElement.save();
  });

  describe('Session Creation', () => {
    it('should create a session with required fields', async () => {
      const session = new Session({
        producerId: testUser._id,
        title: 'Test Session',
        elements: [testElement._id],
        status: 'waiting',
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

      await session.save();

      expect(session.title).toBe('Test Session');
      expect(session.producerId.toString()).toBe(testUser._id.toString());
      expect(session.status).toBe('waiting');
      expect(session.inviteCode).toBeDefined();
    });

    it('should generate unique invite code', async () => {
      const session1 = new Session({
        producerId: testUser._id,
        title: 'Session 1',
        elements: [],
        status: 'waiting',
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

      const session2 = new Session({
        producerId: testUser._id,
        title: 'Session 2',
        elements: [],
        status: 'waiting',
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

      await session1.save();
      await session2.save();

      expect(session1.inviteCode).not.toBe(session2.inviteCode);
    });
  });

  describe('Session Status Management', () => {
    it('should update session status', async () => {
      const session = new Session({
        producerId: testUser._id,
        title: 'Test Session',
        elements: [testElement._id],
        status: 'waiting',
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
      await session.save();

      await session.updateStatus('active');
      expect(session.status).toBe('active');
      expect(session.isLive).toBe(true);
      expect(session.startedAt).toBeDefined();

      await session.updateStatus('paused');
      expect(session.status).toBe('paused');
      expect(session.isLive).toBe(false);

      await session.updateStatus('ended');
      expect(session.status).toBe('ended');
      expect(session.isLive).toBe(false);
      expect(session.endedAt).toBeDefined();
    });
  });

  describe('Session Element Management', () => {
    it('should add element to session', async () => {
      const session = new Session({
        producerId: testUser._id,
        title: 'Test Session',
        elements: [],
        status: 'waiting',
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
      await session.save();

      await session.addElement(testElement._id);
      expect(session.elements.length).toBe(1);
      expect(session.elements[0].toString()).toBe(testElement._id.toString());
    });

    it('should remove element from session', async () => {
      const session = new Session({
        producerId: testUser._id,
        title: 'Test Session',
        elements: [testElement._id],
        status: 'waiting',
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
      await session.save();

      await session.removeElement(testElement._id);
      expect(session.elements.length).toBe(0);
    });

    it('should not exceed max elements', async () => {
      const session = new Session({
        producerId: testUser._id,
        title: 'Test Session',
        elements: [],
        status: 'waiting',
        settings: {
          allowVoting: true,
          allowComments: true,
          maxElements: 1,
          votingDuration: 300,
        },
        stats: {
          totalVotes: 0,
          uniqueVoters: 0,
          averageRating: 0,
          views: 0,
        },
      });
      await session.save();

      await session.addElement(testElement._id);

      const element2 = new Element({
        producerId: testUser._id,
        title: 'Element 2',
        audioUrl: 'https://example.com/audio2.mp3',
        duration: 30,
        fileSize: 1000000,
        mimeType: 'audio/mpeg',
      });
      await element2.save();

      await expect(session.addElement(element2._id)).rejects.toThrow();
    });
  });

  describe('Session Participant Management', () => {
    it('should add participant to session', async () => {
      const session = new Session({
        producerId: testUser._id,
        title: 'Test Session',
        elements: [],
        status: 'waiting',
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
      await session.save();

      const participant = new User({
        email: 'participant@example.com',
        username: 'participant',
        password: 'hashedpassword',
        role: 'listener',
      });
      await participant.save();

      await session.addParticipant(participant._id);
      expect(session.participants.length).toBe(1);
      expect(session.participants[0].userId.toString()).toBe(participant._id.toString());
    });

    it('should remove participant from session', async () => {
      const session = new Session({
        producerId: testUser._id,
        title: 'Test Session',
        elements: [],
        status: 'waiting',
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
      await session.save();

      const participant = new User({
        email: 'participant@example.com',
        username: 'participant',
        password: 'hashedpassword',
        role: 'listener',
      });
      await participant.save();

      await session.addParticipant(participant._id);
      await session.removeParticipant(participant._id);

      const updatedSession = await Session.findById(session._id);
      expect(updatedSession?.participants[0].isActive).toBe(false);
    });
  });
});

