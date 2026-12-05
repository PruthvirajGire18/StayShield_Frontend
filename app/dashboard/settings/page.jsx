'use client';
import { useEffect, useState } from 'react';
import { User, Lock, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import api from '@/lib/api';
import { useToast } from '@/components/ToastProvider';

export default function AccountSettingsPage() {
  const { toast } = useToast();
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    countryCode: 'IN',
    role: 'host',
  });

  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    let active = true;
    const fetchProfile = async () => {
      try {
        const res = await api.get('/auth/me');
        if (!active) return;
        const u = res.data?.data;
        if (u) {
          setProfileForm({
            fullName: u.fullName || '',
            email: u.email || '',
            phoneNumber: u.phoneNumber || '',
            countryCode: u.countryCode || 'IN',
            role: u.role || 'host',
          });
        }
      } catch (err) {
        if (active) setProfileError(err.response?.data?.message || 'Unable to load profile');
      } finally {
        if (active) setLoadingProfile(false);
      }
    };
    fetchProfile();
    return () => {
      active = false;
    };
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setSavingProfile(true);
    try {
      const res = await api.patch('/auth/me', {
        fullName: profileForm.fullName.trim(),
        phoneNumber: profileForm.phoneNumber.trim(),
        countryCode: profileForm.countryCode.trim().toUpperCase(),
      });
      const updated = res.data.data;
      localStorage.setItem('stayshield_user', JSON.stringify(updated));
      toast({
        type: 'success',
        title: 'Profile updated',
        message: 'Your account details have been saved.',
      });
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Could not update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New password and confirmation do not match');
      return;
    }

    setSavingPassword(true);
    try {
      await api.patch('/auth/change-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast({
        type: 'success',
        title: 'Password updated',
        message: 'Your account password has been changed.',
      });
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Could not change password');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200/80 pb-5">
        <p className="section-eyebrow">Account</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
          Account Settings
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Update your profile details and manage your account password.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Profile Card */}
        <div className="surface-card p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <User className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-slate-950">Profile Information</h2>
                <p className="text-xs text-slate-500">Used on policies, certificates, and claim records</p>
              </div>
            </div>
            <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium uppercase text-slate-700">
              {profileForm.role.replace('_', ' ')}
            </span>
          </div>

          {loadingProfile ? (
            <div className="mt-5 space-y-4">
              <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
            </div>
          ) : (
            <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
              {profileError && (
                <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                  {profileError}
                </div>
              )}

              <div>
                <label htmlFor="settings-name" className="mb-1.5 block text-xs font-medium text-slate-700">
                  Full Name *
                </label>
                <input
                  id="settings-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={profileForm.fullName}
                  onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
                  className="field-control"
                />
              </div>

              <div>
                <label htmlFor="settings-email" className="mb-1.5 block text-xs font-medium text-slate-700">
                  Email Address
                </label>
                <input
                  id="settings-email"
                  type="email"
                  disabled
                  value={profileForm.email}
                  className="field-control bg-slate-50 text-slate-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="settings-phone" className="mb-1.5 block text-xs font-medium text-slate-700">
                    Phone Number
                  </label>
                  <input
                    id="settings-phone"
                    type="text"
                    value={profileForm.phoneNumber}
                    onChange={(e) => setProfileForm((p) => ({ ...p, phoneNumber: e.target.value }))}
                    placeholder="+91 9876543210"
                    className="field-control"
                  />
                </div>
                <div>
                  <label htmlFor="settings-country" className="mb-1.5 block text-xs font-medium text-slate-700">
                    Country
                  </label>
                  <input
                    id="settings-country"
                    type="text"
                    required
                    maxLength={2}
                    value={profileForm.countryCode}
                    onChange={(e) => setProfileForm((p) => ({ ...p, countryCode: e.target.value.toUpperCase() }))}
                    className="field-control uppercase"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button type="submit" disabled={savingProfile} className="btn-primary">
                  <CheckCircle2 className="h-4 w-4" />
                  {savingProfile ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Password Card */}
        <div className="surface-card p-5 sm:p-6">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <Lock className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-slate-950">Change Password</h2>
              <p className="text-xs text-slate-500">Verify your current password to set a new one</p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
            {passwordError && (
              <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {passwordError}
              </div>
            )}

            <div>
              <label htmlFor="current-password" className="mb-1.5 block text-xs font-medium text-slate-700">
                Current Password *
              </label>
              <div className="relative">
                <input
                  id="current-password"
                  type={showCurrent ? 'text' : 'password'}
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))}
                  className="field-control pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((v) => !v)}
                  aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                >
                  {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="new-password" className="mb-1.5 block text-xs font-medium text-slate-700">
                New Password *
              </label>
              <div className="relative">
                <input
                  id="new-password"
                  type={showNew ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
                  className="field-control pr-10"
                  placeholder="Minimum 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                >
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirm-password" className="mb-1.5 block text-xs font-medium text-slate-700">
                Confirm New Password *
              </label>
              <input
                id="confirm-password"
                type="password"
                required
                minLength={6}
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                className="field-control"
                placeholder="Re-enter new password"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button type="submit" disabled={savingPassword} className="btn-primary">
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
