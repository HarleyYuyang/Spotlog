import React, { useState } from 'react';
import { Mail, Lock, User, ArrowRight, Loader2 } from 'lucide-react';

interface AuthModalProps {
  onLogin: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate network delay for a better UX feel
    await new Promise(resolve => setTimeout(resolve, 800));
    setIsLoading(false);
    onLogin();
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
      {/* Background with blur */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md transition-all duration-500" />

      {/* Card */}
      <div className="relative bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 fade-in duration-300">
        <div className="p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">SpotLog</h1>
            <p className="text-slate-500 font-medium">
              {isRegister ? 'Create an account to start' : 'Welcome back, photographer'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div className="space-y-1 animate-in slide-in-from-top-2 fade-in duration-200">
                <label className="text-[10px] font-bold text-slate-400 uppercase ml-3 tracking-wider">Name</label>
                <div className="relative group">
                  <User className="absolute left-4 top-3.5 text-slate-400 w-5 h-5 group-focus-within:text-slate-900 transition-colors" />
                  <input
                    type="text"
                    required={isRegister}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-slate-900 focus:bg-white transition-all font-medium text-slate-900 placeholder:text-slate-300"
                    placeholder="Your Name"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase ml-3 tracking-wider">Email</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-3.5 text-slate-400 w-5 h-5 group-focus-within:text-slate-900 transition-colors" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-slate-900 focus:bg-white transition-all font-medium text-slate-900 placeholder:text-slate-300"
                  placeholder="hello@example.com"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase ml-3 tracking-wider">Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-3.5 text-slate-400 w-5 h-5 group-focus-within:text-slate-900 transition-colors" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-slate-900 focus:bg-white transition-all font-medium text-slate-900 placeholder:text-slate-300"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl shadow-xl shadow-slate-900/20 hover:bg-slate-800 hover:shadow-2xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-6 disabled:opacity-70 disabled:cursor-wait"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  {isRegister ? 'Create Account' : 'Sign In'}
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <button
              onClick={() => setIsRegister(!isRegister)}
              className="text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors"
            >
              {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Create one"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};