import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, GraduationCap, Microscope, ShieldCheck, Users } from 'lucide-react';
import { Logo } from '../components/Logo';
import { AuthBiotechBackground } from '../components/effects/AuthBiotechBackground';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import type { UserRole } from '../types';

const ROLE_OPTIONS: { id: UserRole; label: string; icon: React.ReactNode; demoEmail: string }[] = [
  { id: 'student', label: 'Student', icon: <GraduationCap className="w-4 h-4" />, demoEmail: 'student@aayvagam.edu' },
  { id: 'teacher', label: 'Teacher', icon: <Users className="w-4 h-4" />, demoEmail: 'teacher@aayvagam.edu' },
  { id: 'technician', label: 'Lab Technician', icon: <Microscope className="w-4 h-4" />, demoEmail: 'tech@aayvagam.edu' },
  { id: 'admin', label: 'Admin', icon: <ShieldCheck className="w-4 h-4" />, demoEmail: 'admin@aayvagam.edu' },
];

export const AuthPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const initialRole = (searchParams.get('role') as UserRole) || 'student';

  const [mode, setMode] = useState<'login' | 'register' | 'reset'>(initialMode);
  const [role, setRole] = useState<UserRole>(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [issuedToken, setIssuedToken] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { user, loading, login, register } = useAuth();
  const navigate = useNavigate();

  // Redirect already-authenticated users away from login page (e.g. browser back)
  useEffect(() => {
    if (!loading && user && user.role) {
      navigate(`/${user.role}`, { replace: true });
    }
  }, [user, loading, navigate]);

  const redirectForRole = (r: UserRole) => {
    if (r === 'student') navigate('/student');
    else if (r === 'teacher') navigate('/teacher');
    else if (r === 'technician') navigate('/technician');
    else navigate('/admin');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const loggedUser = await login(email, password, role);
        const targetRole = loggedUser?.role || role;
        redirectForRole(targetRole);
      } else if (mode === 'register') {
        if (role === 'admin') {
          throw new Error('Administrator accounts cannot be self-registered.');
        }
        const created = await register({
          email,
          password,
          first_name: firstName,
          last_name: lastName,
          role,
          identifier,
        });
        const targetRole = created?.role || role;
        redirectForRole(targetRole);
      } else {
        if (!issuedToken && !resetToken) {
          const res = await apiFetch<{ detail: string; reset_token?: string }>(
            '/auth/password-reset/',
            { method: 'POST', body: JSON.stringify({ email }) }
          );
          setInfo(res.detail);
          if (res.reset_token) {
            setIssuedToken(res.reset_token);
            setResetToken(res.reset_token);
          }
        } else {
          const res = await apiFetch<{ detail: string }>('/auth/password-reset/confirm/', {
            method: 'POST',
            body: JSON.stringify({ token: resetToken, new_password: newPassword }),
          });
          setInfo(res.detail);
          setMode('login');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (r: UserRole) => {
    setRole(r);
    const map: Record<UserRole, [string, string]> = {
      student: ['student@aayvagam.edu', 'Student@123'],
      teacher: ['teacher@aayvagam.edu', 'Teacher@123'],
      technician: ['tech@aayvagam.edu', 'Tech@123'],
      admin: ['admin@aayvagam.edu', 'Admin@123'],
    };
    setEmail(map[r][0]);
    setPassword(map[r][1]);
  };

  return (
    <div className="min-h-screen bg-[#EAF8F0] flex flex-col justify-center py-10 px-4 relative overflow-hidden">
      <AuthBiotechBackground />
      <div className="max-w-md w-full mx-auto space-y-5 relative z-10">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#0B8F68]"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <Logo size={32} />
        </div>

        <div className="aayvagam-card p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="font-heading text-2xl font-extrabold text-[#17212B]">
              {mode === 'login'
                ? 'Sign in to AAYVAGAM'
                : mode === 'register'
                ? 'Create Department Account'
                : 'Reset Password'}
            </h1>
            <p className="text-sm text-[#64748B] mt-1">
              Select your role and enter your credentials.
            </p>
          </div>

          {mode !== 'reset' && (
            <div className="grid grid-cols-2 gap-2">
              {ROLE_OPTIONS.filter((o) => mode === 'login' || o.id !== 'admin').map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRole(opt.id)}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
                    role === opt.id
                      ? 'bg-[#D9F8E8] border-[#0B8F68] text-[#0B8F68]'
                      : 'bg-white border-[#E2EAE5] text-[#64748B] hover:bg-[#F0FAF4]'
                  }`}
                >
                  {opt.icon}
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#EF4444] font-medium">
              {error}
            </div>
          )}
          {info && (
            <div className="p-3 rounded-xl bg-[#F0FAF4] border border-[#16A36A]/30 text-xs text-[#16A36A] font-medium">
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#17212B] mb-1">First Name</label>
                  <input
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE5] text-sm focus:outline-none focus:border-[#0B8F68]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17212B] mb-1">Last Name</label>
                  <input
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE5] text-sm focus:outline-none focus:border-[#0B8F68]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#17212B] mb-1">
                {mode === 'register' ? 'Email Address' : 'Email or Username'}
              </label>
              <input
                type={mode === 'register' ? 'email' : 'text'}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={role === 'admin' ? 'admin or admin@aayvagam.edu' : 'name@aayvagam.edu'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE5] text-sm focus:outline-none focus:border-[#0B8F68]"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#17212B] mb-1">
                  Roll Number / Employee ID
                </label>
                <input
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g., BT2026042"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE5] text-sm focus:outline-none focus:border-[#0B8F68]"
                />
              </div>
            )}

            {mode !== 'reset' && (
              <div>
                <label className="block text-xs font-semibold text-[#17212B] mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={role === 'admin' ? 'Admin@123 or admin' : 'Enter password'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE5] text-sm focus:outline-none focus:border-[#0B8F68]"
                />
              </div>
            )}

            {mode === 'reset' && (issuedToken || resetToken) && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#17212B] mb-1">Reset Token</label>
                  <input
                    required
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17212B] mb-1">New Password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE5] text-sm"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-primary py-3 text-sm disabled:opacity-60"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : mode === 'register'
                ? 'Create Account'
                : issuedToken
                ? 'Confirm New Password'
                : 'Request Reset Token'}
            </button>
          </form>

          {mode === 'login' && (
            <div className="pt-2 border-t border-[#E2EAE5] space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Quick Demo Credentials
              </p>
              <div className="flex flex-wrap gap-1.5">
                {ROLE_OPTIONS.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => fillDemo(o.id)}
                    className="px-2.5 py-1 rounded-lg bg-[#F0FAF4] border border-[#D9F8E8] text-xs font-medium text-[#0B8F68] hover:bg-[#D9F8E8]"
                  >
                    Fill {o.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
            {mode === 'login' ? (
              <>
                <button type="button" onClick={() => setMode('register')} className="text-[#0B8F68] font-semibold hover:underline">
                  Need an account? Register
                </button>
                <button type="button" onClick={() => setMode('reset')} className="hover:text-[#0B8F68]">
                  Forgot password?
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setMode('login')} className="text-[#0B8F68] font-semibold hover:underline">
                Already have an account? Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
