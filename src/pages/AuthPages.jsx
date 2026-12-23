import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, Lock, Mail, User as UserIcon, Phone, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email, password);
      showToast(`Welcome back, ${user.name}!`, 'success');
      navigate(user.role === 'admin' ? '/admin' : '/account');
    } catch (err) {
      showToast(err.response?.data?.message || 'Sign in failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#F8F6EF] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-[#FFFFFF] border border-[#D8CEB9] rounded-xl p-8 shadow-xs space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-[#10291F] mb-3">
            <Leaf className="w-6 h-6 text-[#173D2C]" />
            <span className="font-serif text-2xl font-semibold">GreenRoots</span>
          </Link>
          <h1 className="font-serif text-2xl font-semibold text-[#10291F]">Welcome Back</h1>
          <p className="text-sm text-[#292D29]/70 mt-1">Sign in to access your wishlist, orders, and My Garden.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#292D29]/45 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md focus:outline-none focus:border-[#173D2C]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-[#292D29]/75">Password</label>
              <Link to="/forgot-password" className="text-xs text-[#173D2C] hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#292D29]/45 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md focus:outline-none focus:border-[#173D2C]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-[#173D2C] hover:bg-[#10291F] text-[#F8F6EF] text-sm font-medium rounded-md transition-colors"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Quick Demo Access */}
        <div className="pt-4 border-t border-[#D8CEB9]/70 space-y-2">
          <p className="text-[11px] uppercase tracking-wider font-semibold text-[#292D29]/60 text-center">
            Demo Accounts
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail('customer@greenroots.com');
                setPassword('GreenRoots@123');
              }}
              className="px-3 py-2 text-xs font-medium bg-[#EEECE1] hover:bg-[#D8CEB9]/70 text-[#10291F] rounded-md"
            >
              Fill Customer Demo
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@greenroots.com');
                setPassword('Admin@1234');
              }}
              className="px-3 py-2 text-xs font-medium bg-[#10291F] hover:bg-[#173D2C] text-[#F8F6EF] rounded-md"
            >
              Fill Admin Demo
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-[#292D29]/75">
          New to GreenRoots?{' '}
          <Link to="/register" className="font-semibold text-[#173D2C] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await register(form);
      showToast('Welcome to GreenRoots! Your account is ready.', 'success');
      navigate('/account');
    } catch (err) {
      showToast(err.response?.data?.message || 'Registration failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#F8F6EF] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-[#FFFFFF] border border-[#D8CEB9] rounded-xl p-8 shadow-xs space-y-6">
        <div className="text-center">
          <h1 className="font-serif text-2xl font-semibold text-[#10291F]">Create Your Account</h1>
          <p className="text-sm text-[#292D29]/70 mt-1">Join GreenRoots to track orders and manage your home garden.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Full Name</label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-[#292D29]/45 absolute left-3 top-3" />
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Rishitaba Rathod"
                className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#292D29]/45 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Phone Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#292D29]/45 absolute left-3 top-3" />
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#292D29]/75 mb-1">Password (min 6 chars)</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#292D29]/45 absolute left-3 top-3" />
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full pl-9 pr-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-[#173D2C] hover:bg-[#10291F] text-[#F8F6EF] text-sm font-medium rounded-md transition-colors"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-[#292D29]/75">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#173D2C] hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [demoCode, setDemoCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRequest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      if (data.demoResetCode) setDemoCode(data.demoResetCode);
      showToast(data.message, 'info');
      setStep('reset');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to process request.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/reset-password', { email, token, newPassword });
      showToast(data.message, 'success');
      navigate('/login');
    } catch (err) {
      showToast(err.response?.data?.message || 'Reset failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#F8F6EF] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-[#FFFFFF] border border-[#D8CEB9] rounded-xl p-8 shadow-xs space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-[#EEECE1] flex items-center justify-center mx-auto mb-3">
            <KeyRound className="w-5 h-5 text-[#173D2C]" />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[#10291F]">
            {step === 'request' ? 'Reset Password' : 'Enter Verification Code'}
          </h1>
          <p className="text-sm text-[#292D29]/70 mt-1">
            {step === 'request'
              ? 'Enter your email address to receive a password reset verification code.'
              : 'Enter the verification code and choose a new password.'}
          </p>
        </div>

        {step === 'request' ? (
          <form onSubmit={handleRequest} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your account email"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md hover:bg-[#10291F]"
            >
              {submitting ? 'Generating Code...' : 'Send Reset Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            {demoCode && (
              <div className="p-3 bg-[#EEECE1] border border-[#D8CEB9] rounded-md text-xs text-[#10291F]">
                Reset Verification Code: <strong className="font-mono">{demoCode}</strong>
              </div>
            )}
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Verification code"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md font-mono"
            />
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 6 characters)"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6EF] border border-[#D8CEB9] rounded-md"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-[#173D2C] text-[#F8F6EF] text-sm font-medium rounded-md hover:bg-[#10291F]"
            >
              {submitting ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}

        <p className="text-center text-sm">
          <Link to="/login" className="text-[#173D2C] hover:underline">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
