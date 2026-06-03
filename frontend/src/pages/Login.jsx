import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { HiOutlineEnvelope, HiOutlineLockClosed } from 'react-icons/hi2';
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

const Login = () => {
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [apiError, setApiError] = useState('');
  const [googleScriptLoaded, setGoogleScriptLoaded] = useState(false);
  
  const navigate = useNavigate();
  const { login, googleLogin, isAuthenticated } = useAuth();
  
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: localStorage.getItem('remembered_email') || '',
      rememberMe: !!localStorage.getItem('remembered_email'),
    }
  });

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
      if (data.rememberMe) {
        localStorage.setItem('remembered_email', data.email);
      } else {
        localStorage.removeItem('remembered_email');
      }

      await login(data.email, data.password);
      toast.success('Welcome back! Logged in successfully.');
    } catch (error) {
      const message = error.response?.data?.message || 'Invalid credentials. Please try again.';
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
      toast.success(`Authenticated via Google as ${account.name}`);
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
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Welcome back</h2>
          <p className="text-dark-400 mt-1 font-light">Sign in to manage your premium workspace</p>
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
            Continue with Google
          </button>
        )}

        {/* Separator */}
        <div className="relative flex items-center justify-center my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-dark-800/80"></div>
          </div>
          <span className="relative px-3 bg-dark-900 text-xs text-dark-500 font-medium uppercase tracking-wider">
            or use credentials
          </span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {apiError && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold leading-relaxed animate-fade-in">
              {apiError}
            </div>
          )}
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

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            icon={<HiOutlineLockClosed className="w-5 h-5" />}
            error={errors.password?.message}
            {...register('password', {
              required: 'Password is required',
              minLength: {
                value: 8,
                message: 'Password must be at least 8 characters',
              },
            })}
          />

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                {...register('rememberMe')}
                className="w-4 h-4 rounded border-dark-600 bg-dark-700 text-primary-500 focus:ring-primary-500 focus:ring-offset-0"
              />
              <span className="text-sm text-dark-400">Remember me</span>
            </label>
          </div>

          <Button type="submit" variant="primary" fullWidth loading={loading} size="lg">
            Sign In
          </Button>
        </form>

        <p className="mt-8 text-center text-dark-400 font-light">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="text-primary-400 hover:text-primary-300 font-semibold transition-colors"
          >
            Create account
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
            Choose a developer profile to log in instantly via Google SSO simulation.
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

export default Login;
