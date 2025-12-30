import { useState, useCallback, useRef } from 'react';

export interface SwipeVoteState {
  isSwiping: boolean;
  swipeDirection: 'left' | 'right' | null;
  swipeDistance: number;
}

/**
 * Hook for swipe-to-vote gesture
 * Swipe right = upvote, Swipe left = downvote
 */
export const useSwipeVote = (
  onVote: (vote: 'up' | 'down') => void,
  threshold: number = 50
) => {
  const [state, setState] = useState<SwipeVoteState>({
    isSwiping: false,
    swipeDirection: null,
    swipeDistance: 0,
  });

  const startX = useRef<number>(0);
  const currentX = useRef<number>(0);

  /**
   * Handle touch start
   */
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
    currentX.current = startX.current;
    setState({
      isSwiping: true,
      swipeDirection: null,
      swipeDistance: 0,
    });
  }, []);

  /**
   * Handle touch move
   */
  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!state.isSwiping) return;

    currentX.current = e.touches[0].clientX;
    const distance = currentX.current - startX.current;
    const direction = distance > 0 ? 'right' : 'left';

    setState({
      isSwiping: true,
      swipeDirection: direction,
      swipeDistance: Math.abs(distance),
    });
  }, [state.isSwiping]);

  /**
   * Handle touch end
   */
  const handleTouchEnd = useCallback(() => {
    if (!state.isSwiping) return;

    const distance = currentX.current - startX.current;
    const absDistance = Math.abs(distance);

    if (absDistance >= threshold) {
      if (distance > 0) {
        // Swipe right = upvote
        onVote('up');
      } else {
        // Swipe left = downvote
        onVote('down');
      }
    }

    setState({
      isSwiping: false,
      swipeDirection: null,
      swipeDistance: 0,
    });
  }, [state.isSwiping, threshold, onVote]);

  /**
   * Handle mouse events (for desktop testing)
   */
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    startX.current = e.clientX;
    currentX.current = startX.current;
    setState({
      isSwiping: true,
      swipeDirection: null,
      swipeDistance: 0,
    });
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!state.isSwiping) return;

    currentX.current = e.clientX;
    const distance = currentX.current - startX.current;
    const direction = distance > 0 ? 'right' : 'left';

    setState({
      isSwiping: true,
      swipeDirection: direction,
      swipeDistance: Math.abs(distance),
    });
  }, [state.isSwiping]);

  const handleMouseUp = useCallback(() => {
    if (!state.isSwiping) return;

    const distance = currentX.current - startX.current;
    const absDistance = Math.abs(distance);

    if (absDistance >= threshold) {
      if (distance > 0) {
        onVote('up');
      } else {
        onVote('down');
      }
    }

    setState({
      isSwiping: false,
      swipeDirection: null,
      swipeDistance: 0,
    });
  }, [state.isSwiping, threshold, onVote]);

  return {
    ...state,
    handlers: {
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
      onMouseDown: handleMouseDown,
      onMouseMove: handleMouseMove,
      onMouseUp: handleMouseUp,
    },
  };
};

export default useSwipeVote;

