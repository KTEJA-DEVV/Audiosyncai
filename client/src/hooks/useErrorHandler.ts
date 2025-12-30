import { useState, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { getErrorMessage, getErrorInfo, ErrorInfo } from '@/utils/errorHandler';

/**
 * Hook for error handling
 * Provides error state and handler functions
 */
export const useErrorHandler = () => {
  const [error, setError] = useState<ErrorInfo | null>(null);
  const [isError, setIsError] = useState(false);

  /**
   * Handle error
   */
  const handleError = useCallback((err: any, options?: {
    showToast?: boolean;
    toastMessage?: string;
    onError?: (errorInfo: ErrorInfo) => void;
  }) => {
    const errorInfo = getErrorInfo(err);
    setError(errorInfo);
    setIsError(true);

    // Show toast if enabled
    if (options?.showToast !== false) {
      const message = options?.toastMessage || errorInfo.message;
      toast.error(message);
    }

    // Call custom error handler
    if (options?.onError) {
      options.onError(errorInfo);
    }

    return errorInfo;
  }, []);

  /**
   * Clear error
   */
  const clearError = useCallback(() => {
    setError(null);
    setIsError(false);
  }, []);

  /**
   * Reset error state
   */
  const reset = useCallback(() => {
    clearError();
  }, [clearError]);

  /**
   * Handle async operation with error handling
   */
  const handleAsync = useCallback(
    async <T,>(
      asyncFn: () => Promise<T>,
      options?: {
        onSuccess?: (data: T) => void;
        onError?: (error: ErrorInfo) => void;
        showToast?: boolean;
        toastMessage?: string;
      }
    ): Promise<T | null> => {
      try {
        clearError();
        const result = await asyncFn();
        if (options?.onSuccess) {
          options.onSuccess(result);
        }
        return result;
      } catch (err: any) {
        handleError(err, {
          showToast: options?.showToast,
          toastMessage: options?.toastMessage,
          onError: options?.onError,
        });
        return null;
      }
    },
    [handleError, clearError]
  );

  return {
    error,
    isError,
    handleError,
    clearError,
    reset,
    handleAsync,
    getErrorMessage: (err: any) => getErrorMessage(err),
  };
};

export default useErrorHandler;

