import React, { useState } from 'react';
import { Activity, Sun, Moon, ArrowRight } from 'lucide-react';

export default function DeviceConnect({ user, onConnect, theme, toggleTheme }) {
  const [deviceId, setDeviceId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleConnect = async (e) => {
    e.preventDefault();
    if (!deviceId.trim()) {
      setError('Please enter a device ID');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { ref, set } = await import('firebase/database');
      const { database } = await import('../firebase');
      
      const trimmedDeviceId = deviceId.trim();
      console.log('🔗 Connecting to device:', trimmedDeviceId);
      
      const deviceUserRef = ref(database, `devices/${trimmedDeviceId}/user`);
      await set(deviceUserRef, {
        userId: user.uid,
        email: user.email,
        displayName: user.displayName || user.email?.split('@')[0] || 'Patient',
        connectedAt: Date.now()
      });
      
      const connectedRef = ref(database, `devices/${trimmedDeviceId}/connected`);
      await set(connectedRef, true);
      
      onConnect(trimmedDeviceId);
    } catch (err) {
      console.error('❌ Connection error:', err);
      setError('Failed to connect: ' + err.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex">
      {/* Left Side - Hero */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-teal-600 to-blue-600">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1200&auto=format&fit=crop"
            alt="Health Device"
            className="w-full h-full object-cover opacity-20"
          />
        </div>
        
        <div className="relative z-10 flex flex-col justify-center px-12 text-white">
          <div className="mb-6">
            <h1 className="text-6xl font-bold mb-4">Connect Device</h1>
            <div className="h-1 w-24 bg-white mb-6"></div>
          </div>
          <p className="text-3xl mb-4">Link Your Health Monitor</p>
          <p className="text-xl text-white/90 max-w-lg">
            Connect your ESP32 health monitor to start tracking your vitals in real-time.
          </p>
        </div>
      </div>

      {/* Right Side - Connect Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative bg-white dark:bg-slate-900">
        <button
          onClick={toggleTheme}
          className="absolute top-8 right-8 p-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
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
            <p className="text-sm text-gray-500 dark:text-gray-500">Powered by TOBBY Device</p>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2 text-gray-900 dark:text-gray-100">Connect Device</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Enter your ESP32 device ID to begin monitoring
            </p>
          </div>

          <form onSubmit={handleConnect} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-gray-100">Device ID</label>
              <input
                type="text"
                placeholder="TOBBY-xxxxxxxx"
                value={deviceId}
                onChange={(e) => {
                  setDeviceId(e.target.value);
                  setError('');
                }}
                disabled={loading}
                className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 transition-all font-mono disabled:opacity-50 text-gray-900 dark:text-gray-100"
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
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  <span>Connecting...</span>
                </>
              ) : (
                <>
                  <span>Connect Device</span>
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 p-6 bg-teal-50 dark:bg-teal-950/20 rounded-lg border border-teal-200 dark:border-teal-800">
            <p className="text-sm text-gray-900 dark:text-gray-100 mb-2 font-medium">
              Find Your Device ID
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Check the OLED display on your ESP32 device for the unique device identifier.
            </p>
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Logged in as <span className="text-gray-900 dark:text-gray-100 font-medium">{user.email}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
