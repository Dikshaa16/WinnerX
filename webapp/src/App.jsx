import React, { useState, useEffect } from 'react';
import { auth, database } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { ref, get } from 'firebase/database';
import AuthScreen from './components/AuthScreen';
import DeviceConnect from './components/DeviceConnect';
import Dashboard from './components/Dashboard';
import DoctorDashboard from './components/DoctorDashboard';
import './index.css';

function App() {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [deviceId, setDeviceId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        try {
          // Get user data from database
          const userRef = ref(database, `users/${currentUser.uid}`);
          const userSnapshot = await get(userRef);
          const userData = userSnapshot.val();
          
          // Get role - check both old structure (users/{uid}/role) and new structure (users/{uid}.role)
          let role = 'patient';
          if (userData) {
            role = userData.role || 'patient';
          } else {
            // Fallback to old structure
            const roleRef = ref(database, `users/${currentUser.uid}/role`);
            const roleSnapshot = await get(roleRef);
            role = roleSnapshot.val() || 'patient';
          }
          
          console.log('User role from Firebase:', role);
          setUserRole(role);
          
          // Only load device ID for patients
          if (role === 'patient') {
            const savedDeviceId = localStorage.getItem(`deviceId_${currentUser.uid}`);
            if (savedDeviceId) {
              setDeviceId(savedDeviceId);
            }
          }
        } catch (error) {
          console.error('Error fetching user role:', error);
          setUserRole('patient'); // Default to patient on error
        }
      } else {
        setUserRole(null);
        setDeviceId(null);
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleDeviceConnect = (devId) => {
    setDeviceId(devId);
    if (user) {
      localStorage.setItem(`deviceId_${user.uid}`, devId);
    }
  };

  const handleDisconnect = () => {
    setDeviceId(null);
    if (user) {
      localStorage.removeItem(`deviceId_${user.uid}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen theme={theme} toggleTheme={toggleTheme} />;
  }

  // Show loading while role is being fetched
  if (userRole === null) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Checking user role...</p>
        </div>
      </div>
    );
  }

  // Doctor Dashboard
  if (userRole === 'doctor') {
    console.log('Rendering Doctor Dashboard'); // Debug log
    return <DoctorDashboard user={user} theme={theme} toggleTheme={toggleTheme} />;
  }

  // Patient Flow
  console.log('Rendering Patient Dashboard'); // Debug log
  if (!deviceId) {
    return <DeviceConnect user={user} onConnect={handleDeviceConnect} theme={theme} toggleTheme={toggleTheme} />;
  }

  return <Dashboard user={user} deviceId={deviceId} onDisconnect={handleDisconnect} theme={theme} toggleTheme={toggleTheme} />;
}

export default App;
