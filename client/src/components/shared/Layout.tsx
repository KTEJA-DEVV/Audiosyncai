import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { fadeIn } from '@/utils/motion';

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <motion.div
      initial={fadeIn.initial}
      animate={fadeIn.animate}
      className="min-h-screen bg-background"
    >
      <main className="container mx-auto px-4 py-section">
        {children}
      </main>
    </motion.div>
  );
};

export default Layout;

