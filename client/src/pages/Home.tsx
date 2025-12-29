import { motion } from 'framer-motion';
import { fadeIn } from '@/utils/motion';

const Home = () => {
  return (
    <motion.div
      initial={fadeIn.initial}
      animate={fadeIn.animate}
      className="min-h-screen bg-background"
    >
      <div className="container mx-auto px-4 py-section">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl font-display font-semibold text-text-primary mb-4">
            AudioSync
          </h1>
          <p className="text-text-secondary text-base">
            Collaborative music creation platform
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default Home;

