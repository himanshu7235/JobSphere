import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Button, Input } from '../components/common/UI';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setInfo(data.message);
      setStep(2);
      toast.success('Verification code generated');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send reset code');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', { email, otp, newPassword });
      toast.success(data.message);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="h-11 w-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
          <KeyRound className="h-5 w-5" />
        </div>
        <h1 className="text-xl font-extrabold text-slate-900">Reset your password</h1>
        <p className="text-sm text-slate-500 mt-1 mb-6">
          {step === 1
            ? 'Enter your account email to receive a 6-digit reset OTP.'
            : 'Enter the 6-digit OTP and choose a new password.'}
        </p>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700 font-medium">
            {error}
          </div>
        )}
        {info && (
          <div className="mb-4 rounded-lg bg-blue-50 border border-blue-200 px-3.5 py-2.5 text-sm text-blue-800 font-medium">
            {info}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <Input label="Email Address" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            <Button type="submit" variant="primary" className="w-full py-2.5" loading={loading}>Send Reset Code</Button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <Input label="6-Digit OTP" required maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="123456" />
            <Input label="New Password" type="password" required minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Minimum 6 characters" />
            <Button type="submit" variant="accent" className="w-full py-2.5" loading={loading}>Reset Password</Button>
          </form>
        )}

        <Link to="/login" className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
        </Link>
      </div>
    </div>
  );
};

export default ForgotPassword;
