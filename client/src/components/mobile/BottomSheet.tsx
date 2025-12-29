import { ReactNode, useEffect, useRef, useState } from 'react';
import { motion, PanInfo, useMotionValue, useTransform } from 'framer-motion';
import { cn } from '@/utils/cn';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  className?: string;
}

/**
 * BottomSheet - Mobile bottom sheet with drag handle
 * Calm Tech: Simple sheet, subtle animations
 */
const BottomSheet = ({
  isOpen,
  onClose,
  children,
  title,
  className,
}: BottomSheetProps) => {
  const [height, setHeight] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);
  const y = useMotionValue(0);
  const opacity = useTransform(y, [0, 300], [1, 0]);

  useEffect(() => {
    if (contentRef.current) {
      setHeight(contentRef.current.scrollHeight);
    }
  }, [children]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = height * 0.3; // 30% of height to close

    if (info.offset.y > threshold || info.velocity.y > 500) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 bg-background/50 z-[1040] md:hidden"
        onClick={onClose}
      />

      {/* Bottom Sheet */}
      <motion.div
        ref={contentRef}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.2}
        onDragEnd={handleDragEnd}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{
          type: 'spring',
          stiffness: 300,
          damping: 30,
          duration: 0.2,
        }}
        style={{ y, opacity, paddingBottom: 'env(safe-area-inset-bottom)' }}
        className={cn(
          'fixed bottom-0 left-0 right-0 bg-surface border-t border-border rounded-t-xl z-[1050] md:hidden max-h-[90vh] flex flex-col',
          className
        )}
      >
        {/* Drag Handle */}
        <div className="flex justify-center pt-2 pb-1">
          <div className="w-8 h-1 bg-border rounded-full" />
        </div>

        {/* Title (optional) */}
        {title && (
          <div className="px-4 pb-3 border-b border-border">
            <h2 className="text-md font-medium text-text-primary">{title}</h2>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {children}
        </div>
      </motion.div>
    </>
  );
};

export default BottomSheet;

