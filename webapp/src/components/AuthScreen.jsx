import React, { useState } from 'react';
import { auth } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { Sun, Moon, Activity, ArrowRight } from 'lucide-react';

export default function AuthScreen({ theme, toggleTheme }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('patient');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        // Save role and user info to database
        const { database } = await import('../firebase');
        const { ref, set } = await import('firebase/database');
        const { updateProfile } = await import('firebase/auth');
        
        // Extract name from email (before @)
        const displayName = email.split('@')[0];
        
        // Update Firebase Auth profile
        await updateProfile(userCredential.user, { displayName });
        
        console.log('Saving user data for:', userCredential.user.uid);
        
        // Save to database
        await set(ref(database, `users/${userCredential.user.uid}`), {
          role: role,
          email: email,
          displayName: displayName,
          createdAt: Date.now()
        });
        
        console.log('User data saved successfully!');
      }
    } catch (err) {
      console.error('Auth error:', err); // Debug log
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex">
      {/* Left Side - Hero */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-teal-600 to-blue-600">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&auto=format&fit=crop"
            alt="Health Monitoring"
            className="w-full h-full object-cover opacity-20"
          />
        </div>
        
        <div className="relative z-10 flex flex-col justify-center px-12 text-white">
          <div className="mb-6">
            <img 
              src="/Medixlogo.svg" 
              alt="MediX" 
              className="h-20 w-auto mb-4"
              style={{ filter: 'brightness(0) invert(1)' }}
            />
            <div className="h-1 w-24 bg-white mb-6"></div>
          </div>
          <p className="text-3xl mb-4">Your AI Health Assistant</p>
          <p className="text-xl text-white/90 max-w-lg">
            Monitor your vitals in real-time with TOBBY device. Get AI-powered health insights. Stay connected to your wellness journey.
          </p>
        </div>
      </div>

      {/* Right Side - Auth Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative bg-white dark:bg-slate-900">
        <button
          onClick={toggleTheme}
          className="absolute top-8 right-8 p-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <Moon className="w-5 h-5 text-gray-600" /> : <Sun className="w-5 h-5 text-gray-300" />}
        </button>

        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden mb-8 text-center">
            <div className="inline-flex items-center justify-center mb-4">
              <img 
                src="/Medixlogo.svg" 
                alt="MediX" 
                className="h-16 w-auto"
              />
            </div>
            <p className="text-gray-600 dark:text-gray-400">Your AI Health Assistant</p>
            <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">Powered by TOBBY Device</p>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2 text-gray-900 dark:text-gray-100">
              {isLogin ? 'Welcome Back' : 'Get Started'}
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              {isLogin ? 'Sign in to access your health dashboard' : 'Create your account to begin monitoring'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-gray-100">I am a</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('patient')}
                    className={`px-4 py-3 rounded-lg border-2 transition-all ${
                      role === 'patient'
                        ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/20 text-teal-600'
                        : 'border-gray-300 dark:border-gray-700 hover:border-teal-600'
                    }`}
                  >
                    <div className="font-semibold">Patient</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">Monitor my health</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('doctor')}
                    className={`px-4 py-3 rounded-lg border-2 transition-all ${
                      role === 'doctor'
                        ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/20 text-teal-600'
                        : 'border-gray-300 dark:border-gray-700 hover:border-teal-600'
                    }`}
                  >
                    <div className="font-semibold">Doctor</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">Monitor patients</div>
                  </button>
                </div>
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-gray-100">Email</label>
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 transition-all text-gray-900 dark:text-gray-100"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-gray-100">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 transition-all text-gray-900 dark:text-gray-100"
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-950/20 text-red-600 p-4 rounded-lg text-sm border border-red-200 dark:border-red-800">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal-600 text-white px-8 py-4 rounded-lg hover:bg-teal-700 transition-all duration-300 inline-flex items-center justify-center group disabled:opacity-50 font-medium"
            >
              <span>{loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}</span>
              {!loading && <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-gray-600 dark:text-gray-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
            >
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <span className="underline font-medium">{isLogin ? 'Sign Up' : 'Sign In'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
