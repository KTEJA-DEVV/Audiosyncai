import { useState } from 'react';
import { RefreshCw, X, ChevronDown, ChevronRight } from 'lucide-react';
import { Button, Badge } from '../ui';
import { cn } from '@/utils/cn';
import { motion, AnimatePresence } from 'framer-motion';

interface Insight {
  id: string;
  type: 'recommendation' | 'alert' | 'warning' | 'info';
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
}

interface AIInsightsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  insights?: Insight[];
  onRefresh?: () => void;
  className?: string;
}

/**
 * AIInsightsPanel - AI insights display
 * Calm Tech: "AI responses in subtly tinted cards, no robot visuals"
 */
const AIInsightsPanel = ({
  isOpen,
  onClose,
  insights = [],
  onRefresh,
  className,
}: AIInsightsPanelProps) => {
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());

  const sections = [
    { id: 'recommendations', label: 'Recommendations' },
    { id: 'trends', label: 'Trends' },
    { id: 'alerts', label: 'Alerts' },
  ];

  const getInsightsByType = (type: Insight['type']) => {
    return insights.filter((insight) => {
      if (type === 'recommendations') return insight.type === 'recommendation';
      if (type === 'trends') return insight.type === 'info';
      if (type === 'alerts') return insight.type === 'alert' || insight.type === 'warning';
      return false;
    });
  };

  const toggleSection = (sectionId: string) => {
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  const getCardStyles = (type: Insight['type']) => {
    switch (type) {
      case 'recommendation':
        return 'bg-accent-muted border-none';
      case 'alert':
      case 'warning':
        return 'bg-warning/15 border-none';
      case 'info':
        return 'bg-surface-elevated border-border';
      default:
        return 'bg-surface-elevated border-border';
    }
  };

  return (
    <>
      {/* Desktop Drawer */}
      <div
        className={cn(
          'hidden md:flex fixed right-0 top-0 bottom-0 w-[320px] bg-surface border-l border-border flex-col z-[1020] transition-transform duration-200',
          isOpen ? 'translate-x-0' : 'translate-x-full',
          className
        )}
      >
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between flex-shrink-0">
          <h2 className="text-md font-medium text-text-primary">Insights</h2>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onRefresh}
              className="p-0 w-8 h-8"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {sections.map((section) => {
            const sectionInsights = getInsightsByType(
              section.id as Insight['type']
            );
            const isCollapsed = collapsedSections.has(section.id);

            if (sectionInsights.length === 0) return null;

            return (
              <div key={section.id} className="space-y-2">
                {/* Section Header */}
                <button
                  onClick={() => toggleSection(section.id)}
                  className="w-full flex items-center justify-between text-sm font-medium text-text-primary hover:text-accent transition-colors"
                >
                  <span>{section.label}</span>
                  {isCollapsed ? (
                    <ChevronRight className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>

                {/* Insights */}
                <AnimatePresence>
                  {!isCollapsed && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="space-y-2 overflow-hidden"
                    >
                      {sectionInsights.map((insight) => (
                        <div
                          key={insight.id}
                          className={cn(
                            'rounded-lg p-3 space-y-2',
                            getCardStyles(insight.type)
                          )}
                        >
                          {/* Title */}
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm text-text-primary font-medium flex-1">
                              {insight.title}
                            </h3>
                            {insight.onDismiss && (
                              <button
                                onClick={insight.onDismiss}
                                className="text-text-muted hover:text-text-secondary transition-colors flex-shrink-0"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            )}
                          </div>

                          {/* Description */}
                          <p className="text-sm text-text-secondary">
                            {insight.description}
                          </p>

                          {/* Action Button */}
                          {insight.actionLabel && insight.onAction && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={insight.onAction}
                              className="mt-2"
                            >
                              {insight.actionLabel}
                            </Button>
                          )}
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

          {insights.length === 0 && (
            <div className="text-center py-8">
              <p className="text-sm text-text-secondary">No insights yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Bottom Sheet */}
      {isOpen && (
        <>
          <div
            className="md:hidden fixed inset-0 bg-background/80 z-[1040]"
            onClick={onClose}
          />
          <div className="md:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-border rounded-t-xl z-[1050] max-h-[80vh] flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between flex-shrink-0">
              <h2 className="text-md font-medium text-text-primary">Insights</h2>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onRefresh}
                  className="p-0 w-8 h-8"
                >
                  <RefreshCw className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="p-0 w-8 h-8"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {sections.map((section) => {
                const sectionInsights = getInsightsByType(
                  section.id as Insight['type']
                );
                const isCollapsed = collapsedSections.has(section.id);

                if (sectionInsights.length === 0) return null;

                return (
                  <div key={section.id} className="space-y-2">
                    <button
                      onClick={() => toggleSection(section.id)}
                      className="w-full flex items-center justify-between text-sm font-medium text-text-primary hover:text-accent transition-colors"
                    >
                      <span>{section.label}</span>
                      {isCollapsed ? (
                        <ChevronRight className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    <AnimatePresence>
                      {!isCollapsed && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.15 }}
                          className="space-y-2 overflow-hidden"
                        >
                          {sectionInsights.map((insight) => (
                            <div
                              key={insight.id}
                              className={cn(
                                'rounded-lg p-3 space-y-2',
                                getCardStyles(insight.type)
                              )}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="text-sm text-text-primary font-medium flex-1">
                                  {insight.title}
                                </h3>
                                {insight.onDismiss && (
                                  <button
                                    onClick={insight.onDismiss}
                                    className="text-text-muted hover:text-text-secondary transition-colors flex-shrink-0"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                              <p className="text-sm text-text-secondary">
                                {insight.description}
                              </p>
                              {insight.actionLabel && insight.onAction && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={insight.onAction}
                                  className="mt-2"
                                >
                                  {insight.actionLabel}
                                </Button>
                              )}
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}

              {insights.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-sm text-text-secondary">No insights yet</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default AIInsightsPanel;

