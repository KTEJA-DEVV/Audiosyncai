import { Request, Response, NextFunction } from 'express';
import {
  AppError,
  ValidationError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
  errorHandler,
} from '../../middleware/error.middleware';
import mongoose from 'mongoose';

describe('Error Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockRequest = {
      originalUrl: '/test',
      method: 'GET',
      ip: '127.0.0.1',
    };
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockNext = jest.fn();
  });

  describe('Error Classes', () => {
    it('should create AppError with default status code', () => {
      const error = new AppError('Test error');
      expect(error.message).toBe('Test error');
      expect(error.statusCode).toBe(500);
      expect(error.isOperational).toBe(true);
    });

    it('should create ValidationError with 400 status', () => {
      const error = new ValidationError('Invalid input');
      expect(error.statusCode).toBe(400);
      expect(error.name).toBe('ValidationError');
    });

    it('should create NotFoundError with 404 status', () => {
      const error = new NotFoundError('User');
      expect(error.statusCode).toBe(404);
      expect(error.message).toBe('User not found');
    });

    it('should create UnauthorizedError with 401 status', () => {
      const error = new UnauthorizedError('Not authorized');
      expect(error.statusCode).toBe(401);
    });

    it('should create ForbiddenError with 403 status', () => {
      const error = new ForbiddenError('Access denied');
      expect(error.statusCode).toBe(403);
    });

    it('should create ConflictError with 409 status', () => {
      const error = new ConflictError('Resource conflict');
      expect(error.statusCode).toBe(409);
    });
  });

  describe('errorHandler', () => {
    it('should handle AppError correctly', () => {
      const error = new AppError('Test error', 400);
      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        error: {
          message: 'Test error',
        },
      });
    });

    it('should handle mongoose CastError', () => {
      const error = new mongoose.Error.CastError('ObjectId', 'invalid', '_id');
      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
    });

    it('should handle mongoose duplicate key error', () => {
      const error: any = new Error('Duplicate key');
      error.code = 11000;
      error.keyPattern = { email: 1 };
      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(409);
    });

    it('should handle mongoose validation error', () => {
      const error = new mongoose.Error.ValidationError();
      error.errors = {
        email: new mongoose.Error.ValidatorError({
          message: 'Email is required',
          path: 'email',
          value: undefined,
        }),
      };
      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });

    it('should default to 500 for unknown errors', () => {
      const error = new Error('Unknown error');
      errorHandler(error, mockRequest as Request, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
    });
  });
});

