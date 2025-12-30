/**
 * Error Handler Utility
 * Centralized error handling for client-side
 */

export interface ApiError {
  success: false;
  error: {
    message: string;
    stack?: string;
    details?: any;
  };
}

export interface ErrorInfo {
  message: string;
  statusCode?: number;
  isNetworkError?: boolean;
  isTimeout?: boolean;
  originalError?: any;
}

/**
 * Extract error message from various error types
 */
export const getErrorMessage = (error: any): string => {
  // API error response
  if (error?.response?.data?.error?.message) {
    return error.response.data.error.message;
  }

  // API error (direct)
  if (error?.error?.message) {
    return error.error.message;
  }

  // Axios error
  if (error?.message) {
    // Network error
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      return 'Request timeout. Please try again.';
    }

    if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
      return 'Network error. Please check your connection.';
    }

    return error.message;
  }

  // String error
  if (typeof error === 'string') {
    return error;
  }

  // Default
  return 'An unexpected error occurred';
};

/**
 * Get error info object
 */
export const getErrorInfo = (error: any): ErrorInfo => {
  const message = getErrorMessage(error);
  const statusCode = error?.response?.status || error?.statusCode;
  const isNetworkError = error?.code === 'ERR_NETWORK' || error?.message?.includes('Network Error');
  const isTimeout = error?.code === 'ECONNABORTED' || error?.message?.includes('timeout');

  return {
    message,
    statusCode,
    isNetworkError,
    isTimeout,
    originalError: error,
  };
};

/**
 * Check if error is a specific status code
 */
export const isErrorStatus = (error: any, statusCode: number): boolean => {
  return error?.response?.status === statusCode || error?.statusCode === statusCode;
};

/**
 * Check if error is a network error
 */
export const isNetworkError = (error: any): boolean => {
  return error?.code === 'ERR_NETWORK' || error?.message?.includes('Network Error');
};

/**
 * Check if error is a timeout
 */
export const isTimeoutError = (error: any): boolean => {
  return error?.code === 'ECONNABORTED' || error?.message?.includes('timeout');
};

/**
 * Check if error is unauthorized
 */
export const isUnauthorizedError = (error: any): boolean => {
  return isErrorStatus(error, 401);
};

/**
 * Check if error is forbidden
 */
export const isForbiddenError = (error: any): boolean => {
  return isErrorStatus(error, 403);
};

/**
 * Check if error is not found
 */
export const isNotFoundError = (error: any): boolean => {
  return isErrorStatus(error, 404);
};

/**
 * Check if error is a validation error
 */
export const isValidationError = (error: any): boolean => {
  return isErrorStatus(error, 400);
};

/**
 * Log error (for debugging)
 */
export const logError = (error: any, context?: string): void => {
  const errorInfo = getErrorInfo(error);
  console.error('Error:', {
    context,
    ...errorInfo,
    stack: error?.stack,
  });
};

export default {
  getErrorMessage,
  getErrorInfo,
  isErrorStatus,
  isNetworkError,
  isTimeoutError,
  isUnauthorizedError,
  isForbiddenError,
  isNotFoundError,
  isValidationError,
  logError,
};

