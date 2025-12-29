import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { fadeIn } from '@/utils/motion';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { toast } from 'react-hot-toast';

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
    role: 'listener' as 'producer' | 'listener',
    acceptTerms: false,
  });
  const [errors, setErrors] = useState<{
    email?: string;
    username?: string;
    password?: string;
    confirmPassword?: string;
    general?: string;
  }>({});
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setErrors({ confirmPassword: 'Passwords do not match' });
      return;
    }

    if (formData.password.length < 8) {
      setErrors({ password: 'Password must be at least 8 characters' });
      return;
    }

    if (!formData.acceptTerms) {
      toast.error('Please accept the terms and conditions');
      return;
    }

    setIsLoading(true);

    try {
      await register({
        email: formData.email,
        username: formData.username,
        password: formData.password,
        role: formData.role,
      });
      toast.success('Account created successfully!');
      navigate('/');
    } catch (error: any) {
      const message = error.response?.data?.error?.message || 'Failed to create account';
      const errorData = error.response?.data?.error;
      
      if (errorData?.errors) {
        const fieldErrors: any = {};
        errorData.errors.forEach((err: any) => {
          if (err.path) {
            fieldErrors[err.path] = err.msg;
          }
        });
        setErrors(fieldErrors);
      } else {
        setErrors({ general: message });
      }
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuth = (provider: 'google' | 'github' | 'spotify') => {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    window.location.href = `${apiUrl}/auth/${provider}`;
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <motion.div
        initial={fadeIn.initial}
        animate={fadeIn.animate}
        transition={fadeIn.transition}
        className="w-full max-w-[400px]"
      >
        <div className="bg-surface border border-border rounded-lg p-8">
          {/* Logo/Title */}
          <div className="text-center mb-6">
            <h1 className="text-xl font-medium text-text-primary">
              Create an account
            </h1>
            <p className="text-sm text-text-secondary mt-1">Get started with AudioSync</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 mt-6">
            {/* Email Input */}
            <div>
              <label htmlFor="email" className="block text-sm text-text-secondary mb-2">
                Email
              </label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="you@example.com"
                required
                disabled={isLoading}
                error={!!errors.email}
              />
              {errors.email && (
                <p className="mt-1 text-sm text-error">{errors.email}</p>
              )}
            </div>

            {/* Username Input */}
            <div>
              <label htmlFor="username" className="block text-sm text-text-secondary mb-2">
                Username
              </label>
              <Input
                id="username"
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                placeholder="username"
                required
                disabled={isLoading}
                error={!!errors.username}
              />
              {errors.username && (
                <p className="mt-1 text-sm text-error">{errors.username}</p>
              )}
            </div>

            {/* Password Input */}
            <div>
              <label htmlFor="password" className="block text-sm text-text-secondary mb-2">
                Password
              </label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                required
                disabled={isLoading}
                error={!!errors.password}
              />
              {errors.password && (
                <p className="mt-1 text-sm text-error">{errors.password}</p>
              )}
            </div>

            {/* Confirm Password Input */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm text-text-secondary mb-2">
                Confirm Password
              </label>
              <Input
                id="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                placeholder="••••••••"
                required
                disabled={isLoading}
                error={!!errors.confirmPassword}
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-error">{errors.confirmPassword}</p>
              )}
            </div>

            {/* Role Selection */}
            <div>
              <label className="block text-sm text-text-secondary mb-2">
                Role
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'producer' })}
                  disabled={isLoading}
                  className={`flex-1 h-10 rounded-md border text-sm font-medium transition-colors ${
                    formData.role === 'producer'
                      ? 'bg-accent-muted text-accent border-accent'
                      : 'bg-transparent text-text-secondary border-border hover:bg-surface-elevated'
                  }`}
                >
                  Producer
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'listener' })}
                  disabled={isLoading}
                  className={`flex-1 h-10 rounded-md border text-sm font-medium transition-colors ${
                    formData.role === 'listener'
                      ? 'bg-accent-muted text-accent border-accent'
                      : 'bg-transparent text-text-secondary border-border hover:bg-surface-elevated'
                  }`}
                >
                  Listener
                </button>
              </div>
            </div>

            {/* Terms Checkbox */}
            <div className="flex items-start gap-2">
              <input
                type="checkbox"
                id="acceptTerms"
                checked={formData.acceptTerms}
                onChange={(e) => setFormData({ ...formData, acceptTerms: e.target.checked })}
                className="mt-0.5 w-4 h-4 rounded border-border bg-surface text-accent focus:ring-2 focus:ring-accent focus:ring-offset-0"
                required
                disabled={isLoading}
              />
              <label htmlFor="acceptTerms" className="text-sm text-text-secondary">
                I agree to the{' '}
                <Link to="/terms" className="text-accent hover:underline">
                  Terms and Conditions
                </Link>
              </label>
            </div>

            {/* General Error */}
            {errors.general && (
              <p className="text-sm text-error">{errors.general}</p>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              className="w-full h-11 text-sm font-medium"
              disabled={isLoading}
              isLoading={isLoading}
            >
              Create account
            </Button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-border"></div>
            <span className="text-xs text-text-muted">or</span>
            <div className="flex-1 h-px bg-border"></div>
          </div>

          {/* OAuth Buttons */}
          <div className="space-y-3">
            <Button
              type="button"
              variant="ghost"
              className="w-full h-11 text-sm font-medium border border-border"
              onClick={() => handleOAuth('google')}
              disabled={isLoading}
            >
              Continue with Google
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full h-11 text-sm font-medium border border-border"
              onClick={() => handleOAuth('github')}
              disabled={isLoading}
            >
              Continue with GitHub
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full h-11 text-sm font-medium border border-border"
              onClick={() => handleOAuth('spotify')}
              disabled={isLoading}
            >
              Continue with Spotify
            </Button>
          </div>

          {/* Sign In Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-text-secondary">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-accent hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;

