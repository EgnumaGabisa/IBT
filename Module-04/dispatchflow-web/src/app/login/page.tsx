'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Truck, Lock, Mail, User as UserIcon } from 'lucide-react';
import { apiRequest, setAuthSession, type AuthUser } from '@/lib/api';
export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'sender' | 'dispatcher' | 'admin'>('dispatcher');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setError(null); setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload = mode === 'login' ? { email, password } : { name: name || 'Dispatch User', email, password, role };
      const res = await apiRequest<{ accessToken: string; user?: AuthUser; id?: string; email?: string; name?: string; role?: AuthUser['role'] }>(endpoint, { method: 'POST', body: JSON.stringify(payload) });
      const userObj: AuthUser = res.user ?? { id: res.id || 'user-id', name: res.name || name || email.split('@')[0], email: res.email || email, role: res.role || role };
      setAuthSession(res.accessToken, userObj); router.push('/');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally { setLoading(false); }
  }
  return (
    <div className='min-h-screen flex items-center justify-center p-4'>
      <div className='w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl'>
        <div className='flex items-center gap-3 mb-6'><div className='p-2.5 rounded-xl bg-indigo-600/20 text-indigo-400'><Truck className='w-6 h-6' /></div><div><h1 className='text-xl font-bold'>DispatchFlow</h1><p className='text-xs text-slate-400'>Field Dispatch Operations</p></div></div>
        <div className='grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-950 mb-5'><button type='button' onClick={() => setMode('login')} className={'py-2 text-sm font-medium rounded-lg ' + (mode === 'login' ? 'bg-indigo-600 text-white' : 'text-slate-400')}>Sign In</button><button type='button' onClick={() => setMode('register')} className={'py-2 text-sm font-medium rounded-lg ' + (mode === 'register' ? 'bg-indigo-600 text-white' : 'text-slate-400')}>Register</button></div>
        {error && <div className='mb-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-300'>{error}</div>}
        <form onSubmit={handleSubmit} className='space-y-4'>
          {mode === 'register' && <div><label className='block text-xs text-slate-400 mb-1'>Full Name</label><div className='relative'><UserIcon className='w-4 h-4 text-slate-500 absolute left-3 top-3' /><input type='text' required value={name} onChange={(e) => setName(e.target.value)} placeholder='Egnuma Gabisa' className='w-full rounded-lg border border-slate-700 bg-slate-950 pl-9 pr-3 py-2 text-sm' /></div></div>}
          <div><label className='block text-xs text-slate-400 mb-1'>Email</label><div className='relative'><Mail className='w-4 h-4 text-slate-500 absolute left-3 top-3' /><input type='email' required value={email} onChange={(e) => setEmail(e.target.value)} placeholder='dispatcher@dispatchflow.et' className='w-full rounded-lg border border-slate-700 bg-slate-950 pl-9 pr-3 py-2 text-sm' /></div></div>
          <div><label className='block text-xs text-slate-400 mb-1'>Password</label><div className='relative'><Lock className='w-4 h-4 text-slate-500 absolute left-3 top-3' /><input type='password' required value={password} onChange={(e) => setPassword(e.target.value)} placeholder='Password123!' className='w-full rounded-lg border border-slate-700 bg-slate-950 pl-9 pr-3 py-2 text-sm' /></div></div>
          {mode === 'register' && <div><label className='block text-xs text-slate-400 mb-1'>Role</label><select value={role} onChange={(e) => setRole(e.target.value as 'sender' | 'dispatcher' | 'admin')} className='w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm'><option value='sender'>Sender</option><option value='dispatcher'>Dispatcher</option><option value='admin'>Admin</option></select></div>}
          <button type='submit' disabled={loading} className='w-full rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 py-2.5 text-sm font-semibold text-white'>{loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}</button>
        </form>
      </div>
    </div>
  );
}
