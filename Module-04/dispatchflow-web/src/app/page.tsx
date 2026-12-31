'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Truck,
  Mail,
  Lock,
  User as UserIcon,
  ShieldCheck,
  Radio,
  ArrowRight,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

type Role = 'sender' | 'dispatcher' | 'admin';

interface AuthUser {
  id?: string;
  _id?: string;
  name?: string;
  fullName?: string;
  email: string;
  role: Role;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:4000';

const TOKEN_KEY = 'df_access_token';
const USER_KEY = 'df_user';

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('sender');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const persistSession = (rawToken: string, rawUser: any) => {
    const normalizedUser: AuthUser = {
      id: rawUser?.id || rawUser?._id,
      name: rawUser?.name || rawUser?.fullName || email.split('@')[0],
      email: rawUser?.email || email.trim(),
      role: (rawUser?.role as Role) || (mode === 'register' ? role : 'sender'),
    };

    localStorage.setItem(TOKEN_KEY, rawToken);
    localStorage.setItem(USER_KEY, JSON.stringify(normalizedUser));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint =
        mode === 'login' ? `${API_URL}/auth/login` : `${API_URL}/auth/register`;

      const payload =
        mode === 'login'
          ? { email: email.trim(), password }
          : {
              name: name.trim() || email.split('@')[0],
              email: email.trim(),
              password,
              role,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const msg =
          Array.isArray(data?.message)
            ? data.message.join(', ')
            : data?.message || 'Authentication failed. Check your credentials.';
        throw new Error(msg);
      }

      const accessToken =
        data?.accessToken ||
        data?.access_token ||
        data?.token ||
        data?.data?.accessToken ||
        data?.data?.access_token;

      if (!accessToken) {
        throw new Error('Server did not return an access token.');
      }

      const userPayload = data?.user || data?.data?.user || data;
      persistSession(accessToken, userPayload);

      router.replace('/');
      router.refresh();
    } catch (err: any) {
      setError(err?.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = (demoEmail: string, demoPass: string) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 grid grid-cols-1 lg:grid-cols-12">
      {/* Left Panel: Deep Navy Blue + Orange Brand Showcase */}
      <aside className="lg:col-span-6 bg-[#0B162C] text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
        {/* Subtle Orange Glow */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-orange-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />

        {/* Top Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/25">
            <Truck className="h-6 w-6 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight">
              Dispatch<span className="text-orange-400">Flow</span>
            </span>
            <p className="text-[11px] uppercase tracking-widest text-slate-400">
              Field Dispatch Operations
            </p>
          </div>
        </div>

        {/* Center Value Proposition */}
        <div className="relative z-10 my-12 space-y-6 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/15 border border-orange-400/30 text-orange-300 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            Real-Time Logistics &amp; Dispatch Control
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold leading-tight tracking-tight">
            Coordinate every shipment from{' '}
            <span className="text-orange-400">origin to doorstep</span> without blind spots.
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Manage senders, dispatchers, and administrators in one unified workspace with
            live status tracking, instant assignments, and shipment audit logs.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            <div className="rounded-xl bg-white/5 border border-white/10 p-4">
              <div className="flex items-center gap-2 text-orange-400 font-semibold text-sm">
                <Radio className="h-4 w-4" />
                Live Socket Updates
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Instant queue &amp; transit changes synced across active sessions.
              </p>
            </div>

            <div className="rounded-xl bg-white/5 border border-white/10 p-4">
              <div className="flex items-center gap-2 text-orange-400 font-semibold text-sm">
                <ShieldCheck className="h-4 w-4" />
                Role-Based Access
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Dedicated permissions for Sender, Dispatcher, and Admin teams.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Status Footer */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 border-t border-white/10 pt-5">
          <span>API Endpoint: {API_URL}</span>
          <span className="inline-flex items-center gap-1.5 text-orange-300 font-medium">
            <span className="h-2 w-2 rounded-full bg-orange-400" />
            v1.0 Operations
          </span>
        </div>
      </aside>

      {/* Right Panel: Clean Light Theme Sign In / Register Form */}
      <main className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12 bg-white lg:bg-slate-50">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-7 sm:p-8">
          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 rounded-lg text-sm font-semibold transition ${
                mode === 'login'
                  ? 'bg-[#0B162C] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 rounded-lg text-sm font-semibold transition ${
                mode === 'register'
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Register
            </button>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900">
              {mode === 'login' ? 'Welcome back' : 'Create an account'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {mode === 'login'
                ? 'Sign in with your DispatchFlow account to access operations.'
                : 'Register a new user account and choose your workspace role.'}
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Abel Tadesse"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none transition"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@dispatchflow.et"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none transition"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as Role)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-orange-500 focus:outline-none transition"
                >
                  <option value="sender">Sender (Create &amp; track shipments)</option>
                  <option value="dispatcher">Dispatcher (Assign &amp; update transit)</option>
                  <option value="admin">Admin (Full operational control)</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-3 px-4 text-sm shadow-sm transition cursor-pointer"
            >
              <span>
                {loading
                  ? mode === 'login'
                    ? 'Signing in...'
                    : 'Creating account...'
                  : mode === 'login'
                  ? 'Sign In to Dashboard'
                  : 'Create Account'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Demo Preset Helper */}
          {mode === 'login' && (
            <div className="mt-6 pt-5 border-t border-slate-100">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                Quick Demo Credentials
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fillDemoAccount('admin@dispatchflow.et', 'StrongPass123')}
                  className="text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                >
                  Admin Preset
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('dispatcher@dispatchflow.et', 'StrongPass123')}
                  className="text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                >
                  Dispatcher Preset
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('sender@dispatchflow.et', 'StrongPass123')}
                  className="text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                >
                  Sender Preset
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}