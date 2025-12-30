import { Request, Response, NextFunction } from 'express';
import asyncHandler from '../../utils/asyncHandler';

describe('asyncHandler', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockRequest = {};
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockNext = jest.fn();
  });

  it('should call the async function and pass through result', async () => {
    const asyncFn = jest.fn().mockResolvedValue('success');
    const handler = asyncHandler(asyncFn);

    await handler(mockRequest as Request, mockResponse as Response, mockNext);

    expect(asyncFn).toHaveBeenCalledWith(mockRequest, mockResponse, mockNext);
  });

  it('should catch errors and pass to next', async () => {
    const error = new Error('Test error');
    const asyncFn = jest.fn().mockRejectedValue(error);
    const handler = asyncHandler(asyncFn);

    await handler(mockRequest as Request, mockResponse as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith(error);
  });

  it('should handle synchronous errors', async () => {
    const error = new Error('Sync error');
    const asyncFn = jest.fn().mockImplementation(() => {
      throw error;
    });
    const handler = asyncHandler(asyncFn);

    await handler(mockRequest as Request, mockResponse as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith(error);
  });
});

