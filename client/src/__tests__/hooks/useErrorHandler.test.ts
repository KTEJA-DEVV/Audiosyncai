import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useErrorHandler } from '@/hooks/useErrorHandler';
import * as toast from 'react-hot-toast';

// Mock react-hot-toast
vi.mock('react-hot-toast', () => ({
  default: {
    error: vi.fn(),
  },
}));

describe('useErrorHandler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with no error', () => {
    const { result } = renderHook(() => useErrorHandler());

    expect(result.current.error).toBeNull();
    expect(result.current.isError).toBe(false);
  });

  it('should handle error and set error state', () => {
    const { result } = renderHook(() => useErrorHandler());
    const testError = new Error('Test error');

    act(() => {
      result.current.handleError(testError);
    });

    expect(result.current.isError).toBe(true);
    expect(result.current.error).toBeTruthy();
    expect(result.current.error?.message).toBe('Test error');
  });

  it('should show toast by default', () => {
    const { result } = renderHook(() => useErrorHandler());
    const testError = new Error('Test error');

    act(() => {
      result.current.handleError(testError);
    });

    expect(toast.default.error).toHaveBeenCalledWith('Test error');
  });

  it('should not show toast when disabled', () => {
    const { result } = renderHook(() => useErrorHandler());
    const testError = new Error('Test error');

    act(() => {
      result.current.handleError(testError, { showToast: false });
    });

    expect(toast.default.error).not.toHaveBeenCalled();
  });

  it('should clear error', () => {
    const { result } = renderHook(() => useErrorHandler());
    const testError = new Error('Test error');

    act(() => {
      result.current.handleError(testError);
      result.current.clearError();
    });

    expect(result.current.isError).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('should handle async operation successfully', async () => {
    const { result } = renderHook(() => useErrorHandler());
    const asyncFn = vi.fn().mockResolvedValue('success');

    let asyncResult: string | null = null;
    await act(async () => {
      asyncResult = await result.current.handleAsync(asyncFn);
    });

    expect(asyncResult).toBe('success');
    expect(result.current.isError).toBe(false);
  });

  it('should handle async operation with error', async () => {
    const { result } = renderHook(() => useErrorHandler());
    const testError = new Error('Async error');
    const asyncFn = vi.fn().mockRejectedValue(testError);

    let asyncResult: string | null = null;
    await act(async () => {
      asyncResult = await result.current.handleAsync(asyncFn);
    });

    expect(asyncResult).toBeNull();
    expect(result.current.isError).toBe(true);
    expect(toast.default.error).toHaveBeenCalled();
  });
});

