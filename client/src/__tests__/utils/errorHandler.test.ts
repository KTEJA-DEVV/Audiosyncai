import { describe, it, expect } from 'vitest';
import {
  getErrorMessage,
  getErrorInfo,
  isNetworkError,
  isTimeoutError,
  isUnauthorizedError,
  isNotFoundError,
  isValidationError,
} from '@/utils/errorHandler';

describe('errorHandler', () => {
  describe('getErrorMessage', () => {
    it('should extract message from API error response', () => {
      const error = {
        response: {
          data: {
            error: {
              message: 'API error message',
            },
          },
        },
      };
      expect(getErrorMessage(error)).toBe('API error message');
    });

    it('should extract message from direct error object', () => {
      const error = {
        error: {
          message: 'Direct error message',
        },
      };
      expect(getErrorMessage(error)).toBe('Direct error message');
    });

    it('should handle network errors', () => {
      const error = {
        code: 'ERR_NETWORK',
        message: 'Network Error',
      };
      expect(getErrorMessage(error)).toBe('Network error. Please check your connection.');
    });

    it('should handle timeout errors', () => {
      const error = {
        code: 'ECONNABORTED',
        message: 'timeout of 5000ms exceeded',
      };
      expect(getErrorMessage(error)).toBe('Request timeout. Please try again.');
    });

    it('should handle string errors', () => {
      expect(getErrorMessage('String error')).toBe('String error');
    });

    it('should return default message for unknown errors', () => {
      expect(getErrorMessage({})).toBe('An unexpected error occurred');
    });
  });

  describe('getErrorInfo', () => {
    it('should return complete error info', () => {
      const error = {
        response: {
          status: 404,
        },
        message: 'Not found',
      };
      const info = getErrorInfo(error);

      expect(info.message).toBe('Not found');
      expect(info.statusCode).toBe(404);
      expect(info.originalError).toBe(error);
    });
  });

  describe('error type checks', () => {
    it('should detect network errors', () => {
      expect(isNetworkError({ code: 'ERR_NETWORK' })).toBe(true);
      expect(isNetworkError({ message: 'Network Error' })).toBe(true);
      expect(isNetworkError({ code: 'OTHER' })).toBe(false);
    });

    it('should detect timeout errors', () => {
      expect(isTimeoutError({ code: 'ECONNABORTED' })).toBe(true);
      expect(isTimeoutError({ message: 'timeout' })).toBe(true);
      expect(isTimeoutError({ code: 'OTHER' })).toBe(false);
    });

    it('should detect unauthorized errors', () => {
      expect(isUnauthorizedError({ response: { status: 401 } })).toBe(true);
      expect(isUnauthorizedError({ statusCode: 401 })).toBe(true);
      expect(isUnauthorizedError({ response: { status: 403 } })).toBe(false);
    });

    it('should detect not found errors', () => {
      expect(isNotFoundError({ response: { status: 404 } })).toBe(true);
      expect(isNotFoundError({ statusCode: 404 })).toBe(true);
    });

    it('should detect validation errors', () => {
      expect(isValidationError({ response: { status: 400 } })).toBe(true);
      expect(isValidationError({ statusCode: 400 })).toBe(true);
    });
  });
});

