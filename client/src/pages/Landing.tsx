import { Link } from 'react-router-dom';
import { Button } from '@/components/ui';
import { ArrowDown } from 'lucide-react';

/**
 * Landing - Landing page
 * Calm Tech: Minimal, text-first, no hero images, fast to load
 */
const Landing = () => {
  const scrollToFeatures = () => {
    const featuresSection = document.getElementById('features');
    featuresSection?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="max-w-[800px] mx-auto px-4 py-24 md:py-32">
        <div className="text-center space-y-6">
          <h1 className="text-3xl md:text-4xl text-text-primary font-display font-medium leading-tight">
            Create music together in real-time
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Producers and audiences collaborate live to shape songs
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <Link to="/register" className="w-full sm:w-auto">
              <Button
                variant="primary"
                size="lg"
                className="w-full sm:w-auto min-w-[140px]"
              >
                Get Started
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="lg"
              onClick={scrollToFeatures}
              leftIcon={<ArrowDown className="w-4 h-4" />}
              className="w-full sm:w-auto min-w-[140px]"
            >
              Learn more
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-[800px] mx-auto px-4 py-16 md:py-24">
        <h2 className="text-xl text-text-primary font-medium mb-12 text-center">
          How it works
        </h2>
        <div className="space-y-12">
          {/* Feature 1 */}
          <div className="space-y-2">
            <h3 className="text-md text-text-primary font-medium">
              Upload sounds
            </h3>
            <p className="text-sm text-text-secondary">
              Producers add drums, bass, melodies, and other elements to create a library of sounds for each session.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="space-y-2">
            <h3 className="text-md text-text-primary font-medium">
              Vote live
            </h3>
            <p className="text-sm text-text-secondary">
              Audience members vote on their favorite elements in real-time, shaping the direction of the music as it's being created.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="space-y-2">
            <h3 className="text-md text-text-primary font-medium">
              Create songs
            </h3>
            <p className="text-sm text-text-secondary">
              AI helps combine the best elements based on votes and feedback, creating finished songs that reflect the collective vision.
            </p>
          </div>
        </div>
      </section>

      {/* Social Proof (optional) */}
      <section className="max-w-[800px] mx-auto px-4 py-12 text-center">
        <p className="text-sm text-text-secondary">
          Join <span className="text-text-primary font-medium">1,234</span> producers creating music
        </p>
      </section>

      {/* Final CTA */}
      <section className="max-w-[800px] mx-auto px-4 py-16 md:py-24">
        <div className="text-center space-y-6">
          <h2 className="text-2xl text-text-primary font-medium">
            Ready to create?
          </h2>
          <p className="text-sm text-text-secondary">
            Start your first session and begin collaborating with your audience.
          </p>
          <div className="pt-4">
            <Link to="/register">
              <Button
                variant="primary"
                size="lg"
                className="min-w-[140px]"
              >
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border mt-24">
        <div className="max-w-[800px] mx-auto px-4 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <nav className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              <a
                href="/about"
                className="text-sm text-text-secondary hover:text-text-primary transition-colors"
              >
                About
              </a>
              <a
                href="/help"
                className="text-sm text-text-secondary hover:text-text-primary transition-colors"
              >
                Help
              </a>
              <a
                href="/terms"
                className="text-sm text-text-secondary hover:text-text-primary transition-colors"
              >
                Terms
              </a>
              <a
                href="/privacy"
                className="text-sm text-text-secondary hover:text-text-primary transition-colors"
              >
                Privacy
              </a>
            </nav>
            <p className="text-xs text-text-muted">
              © {new Date().getFullYear()} AudioSync. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

