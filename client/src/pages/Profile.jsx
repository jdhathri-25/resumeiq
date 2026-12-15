import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { authApi } from '../lib/api';
import { useToast } from '../components/Toast';
import GoogleSignInButton from '../components/GoogleSignInButton';

export default function Profile() {
  const { user, logout, refreshUser } = useAuth();
  const toast = useToast();
  const [linkingGoogle, setLinkingGoogle] = useState(false);
  const [unlinking, setUnlinking] = useState(false);

  const providers = (() => {
    if (!user?.authProviders) return ['password'];
    if (Array.isArray(user.authProviders)) return user.authProviders;
    try { return JSON.parse(user.authProviders); } catch { return ['password']; }
  })();

  const hasGoogle = providers.includes('google');
  const hasPassword = providers.includes('password');

  const handleLinkGoogle = async (idToken) => {
    setLinkingGoogle(true);
    try {
      await authApi.linkGoogle(idToken);
      await refreshUser();
      toast('Google account linked!', 'success');
    } catch (err) {
      toast(err.message || 'Failed to link Google', 'error');
    } finally {
      setLinkingGoogle(false);
    }
  };

  const handleUnlinkGoogle = async () => {
    if (!hasPassword) {
      toast('Set a password before unlinking Google to keep account access.', 'warning');
      return;
    }
    setUnlinking(true);
    try {
      await authApi.unlinkGoogle();
      await refreshUser();
      toast('Google account unlinked.', 'success');
    } catch (err) {
      toast(err.message || 'Failed to unlink Google', 'error');
    } finally {
      setUnlinking(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-white mb-6">Profile</h1>

        {/* Avatar + name */}
        <div className="card mb-5">
          <div className="flex items-center gap-5">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="w-16 h-16 rounded-full object-cover ring-2 ring-indigo-500"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center text-white text-2xl font-bold">
                {user.name?.[0]?.toUpperCase() || 'U'}
              </div>
            )}
            <div>
              <h2 className="text-xl font-bold text-white">{user.name}</h2>
              <p className="text-slate-400 text-sm">{user.email}</p>
              <div className="flex items-center gap-2 mt-1">
                {user.emailVerified ? (
                  <span className="text-xs text-emerald-400 bg-emerald-900/30 px-2 py-0.5 rounded-full border border-emerald-800">
                    ✓ Verified
                  </span>
                ) : (
                  <span className="text-xs text-amber-400 bg-amber-900/30 px-2 py-0.5 rounded-full border border-amber-800">
                    Unverified
                  </span>
                )}
                {user.isAdmin && (
                  <span className="text-xs text-purple-400 bg-purple-900/30 px-2 py-0.5 rounded-full border border-purple-800">
                    Admin
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-700 grid grid-cols-2 gap-4 text-sm text-slate-400">
            <div>
              <span className="text-slate-500 text-xs uppercase font-semibold">Member since</span>
              <p className="text-slate-200 mt-0.5">
                {new Date(user.createdAt).toLocaleDateString('en-US', { dateStyle: 'long' })}
              </p>
            </div>
            <div>
              <span className="text-slate-500 text-xs uppercase font-semibold">Auth methods</span>
              <p className="text-slate-200 mt-0.5">{providers.join(', ')}</p>
            </div>
          </div>
        </div>

        {/* Connected accounts */}
        <div className="card mb-5">
          <h3 className="font-semibold text-slate-200 mb-4">Connected Accounts</h3>

          {/* Google */}
          <div className="flex items-center justify-between gap-4 p-3 bg-slate-700/40 rounded-xl mb-3">
            <div className="flex items-center gap-3">
              <svg className="w-6 h-6 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <div>
                <p className="text-sm font-medium text-slate-200">Google</p>
                <p className="text-xs text-slate-500">{hasGoogle ? 'Connected' : 'Not connected'}</p>
              </div>
            </div>
            {hasGoogle ? (
              <button
                onClick={handleUnlinkGoogle}
                disabled={unlinking || !hasPassword}
                className="btn-secondary py-1.5 px-4 text-xs"
                title={!hasPassword ? 'Set a password first to unlink Google' : 'Unlink Google'}
              >
                {unlinking ? 'Unlinking…' : 'Unlink'}
              </button>
            ) : (
              <div className="shrink-0">
                <GoogleSignInButton onToken={handleLinkGoogle} disabled={linkingGoogle} />
              </div>
            )}
          </div>

          {/* Password */}
          <div className="flex items-center justify-between gap-4 p-3 bg-slate-700/40 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 shrink-0 rounded-full bg-slate-600 flex items-center justify-center text-xs">🔑</div>
              <div>
                <p className="text-sm font-medium text-slate-200">Password</p>
                <p className="text-xs text-slate-500">{hasPassword ? 'Set' : 'Not set'}</p>
              </div>
            </div>
            <span className={`text-xs px-2 py-1 rounded-full ${hasPassword ? 'bg-emerald-900/40 text-emerald-400' : 'bg-slate-700 text-slate-400'}`}>
              {hasPassword ? '✓ Active' : 'Not set'}
            </span>
          </div>

          {!hasPassword && (
            <p className="text-xs text-amber-400 mt-3 p-2 bg-amber-900/20 rounded-lg border border-amber-800/50">
              ⚠️ You are signed in with Google only. You cannot unlink Google until you set a password.
            </p>
          )}
        </div>

        {/* Danger zone */}
        <div className="card border-red-900/40">
          <h3 className="font-semibold text-slate-200 mb-4">Session</h3>
          <button
            onClick={logout}
            className="w-full py-2.5 px-4 bg-red-900/30 hover:bg-red-900/50 border border-red-800 text-red-400 rounded-xl font-medium text-sm transition-colors"
          >
            🚪 Sign Out
          </button>
        </div>
      </motion.div>
    </div>
  );
}
