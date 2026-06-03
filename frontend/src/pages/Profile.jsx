import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { HiOutlineUser, HiOutlineLockClosed, HiOutlineCheck } from 'react-icons/hi2';
import { useAuth } from '../context/AuthContext';
import authService from '../services/auth.service';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { getInitials } from '../utils/helpers';

export default function Profile() {
  const { user, fetchProfile } = useAuth();
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Forms setup
  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors },
    watch,
  } = useForm();

  const newPassword = watch('newPassword');

  const onUpdateProfile = async (data) => {
    setProfileLoading(true);
    try {
      await authService.updateProfile(data);
      toast.success('Profile updated successfully!');
      await fetchProfile();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setProfileLoading(false);
    }
  };

  const onUpdatePassword = async (data) => {
    setPasswordLoading(true);
    try {
      await authService.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success('Password changed successfully!');
      resetPasswordForm();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Settings</h1>
        <p className="text-dark-400 mt-1">Manage your account credentials and connections</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Side: Avatar Card & Account Info */}
        <div className="md:col-span-1 space-y-6">
          <div className="glass-card p-6 flex flex-col items-center text-center">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-24 h-24 rounded-full object-cover border-2 border-primary-500/30"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white text-3xl font-extrabold shadow-lg shadow-primary-500/10">
                {getInitials(user?.name)}
              </div>
            )}
            <h2 className="text-lg font-bold text-white mt-4">{user?.name}</h2>
            <p className="text-xs text-dark-400 mt-1 capitalize">{user?.role} Account</p>

            {/* Google Connection Status */}
            <div className="w-full border-t border-dark-800/60 mt-6 pt-6 flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-dark-400">Google OAuth</span>
                {user?.googleId ? (
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full">
                    <HiOutlineCheck className="w-3.5 h-3.5" />
                    Connected
                  </span>
                ) : (
                  <span className="text-dark-500 font-medium">Not Connected</span>
                )}
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-dark-400">Member Since</span>
                <span className="text-dark-300 font-medium">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Profile & Password Edit Panel */}
        <div className="md:col-span-2 space-y-6">
          {/* Profile Edit Info */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 border-b border-dark-800/60 pb-4 mb-6">
              <HiOutlineUser className="w-5 h-5 text-primary-400" />
              <h3 className="text-lg font-bold text-white">Profile Information</h3>
            </div>

            <form onSubmit={handleProfileSubmit(onUpdateProfile)} className="space-y-4">
              <Input
                label="Full Name"
                {...registerProfile('name', { required: 'Name is required' })}
                error={profileErrors.name?.message}
                placeholder="Enter your name"
              />

              <Input
                label="Email Address"
                {...registerProfile('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address',
                  },
                })}
                error={profileErrors.email?.message}
                placeholder="Enter your email"
              />

              <div className="flex justify-end pt-2">
                <Button type="submit" loading={profileLoading} variant="primary">
                  Save Changes
                </Button>
              </div>
            </form>
          </div>

          {/* Password Edit Panel */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 border-b border-dark-800/60 pb-4 mb-6">
              <HiOutlineLockClosed className="w-5 h-5 text-primary-400" />
              <h3 className="text-lg font-bold text-white">Security & Password</h3>
            </div>

            <form onSubmit={handlePasswordSubmit(onUpdatePassword)} className="space-y-4">
              {/* Only require current password if they have a password already */}
              <Input
                label="Current Password"
                type="password"
                {...registerPassword('currentPassword', {
                  required: user?.googleId ? false : 'Current password is required',
                })}
                error={passwordErrors.currentPassword?.message}
                placeholder="••••••••"
              />

              <Input
                label="New Password"
                type="password"
                {...registerPassword('newPassword', {
                  required: 'New password is required',
                  minLength: {
                    value: 8,
                    message: 'Password must be at least 8 characters',
                  },
                })}
                error={passwordErrors.newPassword?.message}
                placeholder="••••••••"
              />

              <Input
                label="Confirm New Password"
                type="password"
                {...registerPassword('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: (val) => val === newPassword || 'Passwords do not match',
                })}
                error={passwordErrors.confirmPassword?.message}
                placeholder="••••••••"
              />

              <div className="flex justify-end pt-2">
                <Button type="submit" loading={passwordLoading} variant="primary">
                  Change Password
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
