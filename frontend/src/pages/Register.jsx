import { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { HiOutlineEnvelope, HiOutlineLockClosed, HiOutlineUser } from 'react-icons/hi2';
import AuthLayout from '../layouts/AuthLayout';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/ui/Modal';

const MOCK_GOOGLE_ACCOUNTS = [
  {
    id: 'google-admin-1',
    name: 'Sarah Connor (Admin)',
    email: 'sarah.connor@taskflow.pro',
    picture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop&crop=faces',
    role: 'admin',
  },
  {
    id: 'google-recruiter-2',
    name: 'Alex Mercer (Lead Evaluator)',
    email: 'alex.mercer@taskflow.pro',
    picture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&crop=faces',
    role: 'admin',
  },
  {
    id: 'google-user-3',
    name: 'Dev Evaluator (User)',
    email: 'recruiter.demo@taskflow.pro',
    picture: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&h=120&fit=crop&crop=faces',
    role: 'user',
  },
];

const getPasswordStrength = (password) => {
  if (!password) return { score: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-red-500' };
  if (score <= 2) return { score: 2, label: 'Fair', color: 'bg-amber-500' };
  if (score <= 3) return { score: 3, label: 'Good', color: 'bg-yellow-400' };
  if (score <= 4) return { score: 4, label: 'Strong', color: 'bg-emerald-400' };
  return { score: 5, label: 'Excellent', color: 'bg-emerald-500' };
};

const Register = () => {
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [apiError, setApiError] = useState('');
  const [googleScriptLoaded, setGoogleScriptLoaded] = useState(false);

  const navigate = useNavigate();
  const { register: registerUser, googleLogin, isAuthenticated } = useAuth();
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const watchPassword = watch('password', '');
  const strength = useMemo(() => getPasswordStrength(watchPassword), [watchPassword]);

  // Dynamically load Google GSI client library
  useEffect(() => {
    const clientID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientID) return;

    if (window.google) {
      setGoogleScriptLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => setGoogleScriptLoaded(true);
    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = async (data) => {
    setLoading(true);
    setApiError('');
    try {
      await registerUser(data.name, data.email, data.password);
      toast.success('Account created successfully! Please sign in.');
      navigate('/login');
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      setApiError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleRealGoogleLogin = async (response) => {
    setShowGoogleModal(false);
    setGoogleLoading(true);
    setApiError('');
    try {
      await googleLogin(response.credential, false);
      toast.success('Authenticated via Google successfully!');
    } catch (err) {
      const message = err.response?.data?.message || 'Google authentication failed';
      setApiError(message);
      toast.error(message);
    } finally {
      setGoogleLoading(false);
    }
  };

  // Initialize Google SDK when script is loaded
  useEffect(() => {
    const clientID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (googleScriptLoaded && clientID && window.google) {
      window.google.accounts.id.initialize({
        client_id: clientID,
        callback: handleRealGoogleLogin,
      });
    }
  }, [googleScriptLoaded]);

  // Render button directly on page when script loads
  useEffect(() => {
    const clientID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (googleScriptLoaded && clientID && window.google) {
      setTimeout(() => {
        const btnDiv = document.getElementById('google-real-btn');
        if (btnDiv) {
          window.google.accounts.id.renderButton(btnDiv, {
            theme: 'filled_black',
            size: 'large',
            width: btnDiv.offsetWidth || 350,
            shape: 'rectangular',
            text: 'continue_with',
          });
        }
      }, 50);
    }
  }, [googleScriptLoaded]);

  const handleGoogleSelect = async (account) => {
    setShowGoogleModal(false);
    setGoogleLoading(true);
    setApiError('');
    try {
      await googleLogin(
        `mock_${account.id}`,
        true,
        {
          sub: account.id,
          name: account.name,
          email: account.email,
          picture: account.picture,
          role: account.role,
        }
      );
      toast.success(`Registered and Logged in as ${account.name}`);
    } catch (err) {
      const message = err.response?.data?.message || 'Google authentication failed';
      setApiError(message);
      toast.error(message);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="animate-fadeIn">
        <div className="mb-8 text-center lg:text-left">
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Create an account</h2>
          <p className="text-dark-400 mt-1 font-light">Start managing your tasks with velocity</p>
        </div>

        {/* Premium Google Button */}
        {import.meta.env.VITE_GOOGLE_CLIENT_ID ? (
          <div className="w-full flex justify-center mb-6">
            <div id="google-real-btn" className="w-full flex justify-center min-h-[46px]" />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowGoogleModal(true)}
            disabled={googleLoading || loading}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-dark-900 border border-dark-800/80 hover:border-dark-700 rounded-xl font-semibold text-white shadow-lg active:scale-98 transition-all hover:bg-dark-800/50 mb-6 group disabled:opacity-50"
          >
            <svg className="w-5 h-5 flex-shrink-0 group-hover:scale-105 transition-transform" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
              <g transform="matrix(1, 0, 0, 1, 0, 0)">
                <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1v2.57h3.3c1.93,-1.78 3.04,-4.4 3.04,-7.47C21.68,11.95 21.57,11.5 21.35,11.1z" fill="#4285F4" />
                <path d="M12,20.73c2.43,0 4.47,-0.8 5.96,-2.19l-3.3,-2.57c-0.9,0.6 -2.07,0.97 -3.22,0.97 -2.48,0 -4.59,-1.67 -5.34,-3.91l-3.41,2.64C4.16,18.73 7.82,20.73 12,20.73z" fill="#34A853" />
                <path d="M6.66,13.03a5.24,5.24 0 0 1 0,-3.34L3.25,7.05a8.77,8.77 0 0 0 0,9.35l3.41,-2.64z" fill="#FBBC05" />
                <path d="M12,6.97c1.32,0 2.5,0.45 3.44,1.35l2.58,-2.58C16.46,4.24 14.43,3.27 12,3.27 7.82,3.27 4.16,5.27 2.68,8.96l3.41,2.64C6.84,8.64 8.95,6.97 12,6.97z" fill="#EA4335" />
              </g>
            </svg>
            Sign Up with Google
          </button>
        )}

        {/* Separator */}
        <div className="relative flex items-center justify-center my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-dark-800/80"></div>
          </div>
          <span className="relative px-3 bg-dark-900 text-xs text-dark-500 font-medium uppercase tracking-wider">
            or register manually
          </span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {apiError && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold leading-relaxed animate-fade-in">
              {apiError}
            </div>
          )}
          <Input
            label="Full Name"
            type="text"
            placeholder="John Doe"
            icon={<HiOutlineUser className="w-5 h-5" />}
            error={errors.name?.message}
            {...register('name', {
              required: 'Name is required',
              minLength: { value: 2, message: 'Name must be at least 2 characters' },
              maxLength: { value: 50, message: 'Name must be less than 50 characters' },
            })}
          />

          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            icon={<HiOutlineEnvelope className="w-5 h-5" />}
            error={errors.email?.message}
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address',
              },
            })}
          />

          <div>
            <Input
              label="Password"
              type="password"
              placeholder="Create a strong password"
              icon={<HiOutlineLockClosed className="w-5 h-5" />}
              error={errors.password?.message}
              {...register('password', {
                required: 'Password is required',
                minLength: {
                  value: 8,
                  message: 'Password must be at least 8 characters',
                },
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                  message: 'Password must contain uppercase, lowercase, and a number',
                },
              })}
            />
            {watchPassword && (
              <div className="mt-2">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-dark-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${strength.color}`}
                      style={{ width: `${(strength.score / 5) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-dark-400 w-16">{strength.label}</span>
                </div>
              </div>
            )}
          </div>

          <Button type="submit" variant="primary" fullWidth loading={loading} size="lg">
            Create Account
          </Button>
        </form>

        <p className="mt-8 text-center text-dark-400 font-light">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-primary-400 hover:text-primary-300 font-semibold transition-colors"
          >
            Sign in
          </Link>
        </p>
      </div>

      {/* simulated google identity provider modal */}
      <Modal
        isOpen={showGoogleModal}
        onClose={() => setShowGoogleModal(false)}
        title="Sign in with Google"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-dark-400 text-center font-light mb-6">
            Choose a developer profile to register and log in instantly via Google SSO simulation.
          </p>

          <div className="space-y-3">
            {MOCK_GOOGLE_ACCOUNTS.map((account) => (
              <button
                key={account.id}
                onClick={() => handleGoogleSelect(account)}
                className="w-full flex items-center gap-4 p-3 bg-dark-900 border border-dark-800/80 hover:border-primary-500/30 hover:bg-dark-800/40 rounded-xl transition-all text-left"
              >
                <img
                  src={account.picture}
                  alt={account.name}
                  className="w-10 h-10 rounded-full object-cover border border-dark-700"
                />
                <div>
                  <h4 className="text-sm font-bold text-white leading-tight">{account.name}</h4>
                  <p className="text-xs text-dark-500 font-light">{account.email}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </Modal>
    </AuthLayout>
  );
};

export default Register;
