import { useRef, useCallback } from 'react';

export interface SwipeHandlers {
  onTouchStart: (e: React.TouchEvent) => void;
  onTouchMove: (e: React.TouchEvent) => void;
  onTouchEnd: (e: React.TouchEvent) => void;
}

export interface SwipeOptions {
  threshold?: number; // Minimum distance in pixels
  velocity?: number; // Minimum velocity in px/ms
  direction?: 'horizontal' | 'vertical' | 'both';
  preventDefault?: boolean;
}

export interface SwipeState {
  isSwiping: boolean;
  direction: 'left' | 'right' | 'up' | 'down' | null;
  distance: number;
  velocity: number;
}

/**
 * Hook for swipe gesture detection
 */
export const useSwipeGestures = (
  onSwipe: (direction: 'left' | 'right' | 'up' | 'down', distance: number) => void,
  options: SwipeOptions = {}
) => {
  const {
    threshold = 50,
    velocity: minVelocity = 0.1,
    direction: allowedDirection = 'both',
    preventDefault = true,
  } = options;

  const startPos = useRef<{ x: number; y: number; time: number } | null>(null);
  const currentPos = useRef<{ x: number; y: number; time: number } | null>(null);
  const isSwipingRef = useRef(false);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (preventDefault) {
        e.preventDefault();
      }

      const touch = e.touches[0];
      const now = Date.now();
      startPos.current = { x: touch.clientX, y: touch.clientY, time: now };
      currentPos.current = { x: touch.clientX, y: touch.clientY, time: now };
      isSwipingRef.current = true;
    },
    [preventDefault]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!startPos.current || !isSwipingRef.current) return;

      if (preventDefault) {
        e.preventDefault();
      }

      const touch = e.touches[0];
      const now = Date.now();
      currentPos.current = { x: touch.clientX, y: touch.clientY, time: now };
    },
    [preventDefault]
  );

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (!startPos.current || !currentPos.current || !isSwipingRef.current) {
        return;
      }

      if (preventDefault) {
        e.preventDefault();
      }

      const start = startPos.current;
      const current = currentPos.current;

      const deltaX = current.x - start.x;
      const deltaY = current.y - start.y;
      const deltaTime = current.time - start.time;

      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
      const velocity = distance / deltaTime;

      // Determine direction
      let direction: 'left' | 'right' | 'up' | 'down' | null = null;

      if (allowedDirection === 'horizontal' || allowedDirection === 'both') {
        if (absX > absY && absX >= threshold) {
          direction = deltaX > 0 ? 'right' : 'left';
        }
      }

      if (allowedDirection === 'vertical' || allowedDirection === 'both') {
        if (absY > absX && absY >= threshold) {
          direction = deltaY > 0 ? 'down' : 'up';
        }
      }

      // Check velocity threshold
      if (direction && velocity >= minVelocity) {
        onSwipe(direction, distance);
      }

      // Reset
      startPos.current = null;
      currentPos.current = null;
      isSwipingRef.current = false;
    },
    [threshold, minVelocity, allowedDirection, onSwipe, preventDefault]
  );

  return {
    handlers: {
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
    },
  };
};

/**
 * Hook for horizontal swipe only
 */
export const useHorizontalSwipe = (
  onSwipe: (direction: 'left' | 'right', distance: number) => void,
  options?: Omit<SwipeOptions, 'direction'>
) => {
  return useSwipeGestures(onSwipe, { ...options, direction: 'horizontal' });
};

/**
 * Hook for vertical swipe only
 */
export const useVerticalSwipe = (
  onSwipe: (direction: 'up' | 'down', distance: number) => void,
  options?: Omit<SwipeOptions, 'direction'>
) => {
  return useSwipeGestures(onSwipe, { ...options, direction: 'vertical' });
};

export default useSwipeGestures;

