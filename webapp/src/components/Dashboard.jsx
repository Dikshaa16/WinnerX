import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { auth, database } from '../firebase';
import { signOut } from 'firebase/auth';
import { ref, onValue, set } from 'firebase/database';
import {
  Sun, Moon, LogOut, User, Activity, Menu, X, Heart, Phone,
  Home, Calendar, MessageSquare, Bot, Settings, Bell, Search, Bug
} from 'lucide-react';
import DashboardHome from './DashboardHome';
import HealthData from './HealthData';
import TobbyAI from './TobbyAI';
import EmergencySOS from './EmergencySOS';
import AdvancedDoctorMessages from './AdvancedDoctorMessages';
import PatientAppointments from './PatientAppointments';
import DataDebugger from './DataDebugger';

export default function Dashboard({ user, deviceId, onDisconnect, theme, toggleTheme }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [healthData, setHealthData] = useState({ heartRate: 0, spO2: 0, temperature: 0, timestamp: 0 });
  const [history, setHistory] = useState([]);
  const [webChatHistory, setWebChatHistory] = useState([]);
  const [deviceChatHistory, setDeviceChatHistory] = useState([]);
  const [deviceStatus, setDeviceStatus] = useState('offline');

  useEffect(() => {
    const currentDataRef = ref(database, `devices/${deviceId}/health_data/current`);
    const unsubscribe1 = onValue(currentDataRef, (snapshot) => {
      const data = snapshot.val();
      if (data) setHealthData(data);
    });

    const deviceUserRef = ref(database, `devices/${deviceId}/user`);
    set(deviceUserRef, {
      userId: user.uid,
      email: user.email,
      displayName: user.displayName || user.email?.split('@')[0] || 'Patient',
      connectedAt: Date.now()
    });

    const statusRef = ref(database, `devices/${deviceId}/status`);
    const unsubscribe2 = onValue(statusRef, (snapshot) => {
      const status = snapshot.val();
      if (status?.online) {
        setDeviceStatus('online');
      } else {
        setDeviceStatus('offline');
      }
    });

    const historyRef = ref(database, `users/${user.uid}/health_history`);
    const unsubscribe3 = onValue(historyRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const historyArray = Object.values(data).sort((a, b) => b.timestamp - a.timestamp).slice(0, 100);
        setHistory(historyArray);
      } else {
        setHistory([]);
      }
    });

    const webChatRef = ref(database, `users/${user.uid}/web_chat_history`);
    const unsubscribe4 = onValue(webChatRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const chatArray = Object.values(data).sort((a, b) => a.timestamp - b.timestamp);
        setWebChatHistory(chatArray);
      } else {
        setWebChatHistory([]);
      }
    });

    const deviceChatPath = `users/${user.uid}/device_chat_history`;
    const deviceChatRef = ref(database, deviceChatPath);
    const unsubscribe5 = onValue(deviceChatRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const chatArray = Object.values(data).sort((a, b) => a.timestamp - b.timestamp);
        setDeviceChatHistory(chatArray);
      } else {
        setDeviceChatHistory([]);
      }
    });

    return () => {
      unsubscribe1();
      unsubscribe2();
      unsubscribe3();
      unsubscribe4();
      unsubscribe5();
    };
  }, [deviceId, user.uid, user.email]);

  const sendCommand = async (action) => {
    const commandRef = ref(database, `devices/${deviceId}/commands/pending`);
    await set(commandRef, { action, timestamp: Date.now(), userId: user.uid });
  };

  const handleDisconnectDevice = async () => {
    if (window.confirm('Are you sure you want to disconnect this device?')) {
      try {
        const connectedRef = ref(database, `devices/${deviceId}/connected`);
        await set(connectedRef, false);
        
        const statusRef = ref(database, `devices/${deviceId}/status`);
        await set(statusRef, { online: false, lastSeen: Date.now() });
        
        const userRef = ref(database, `devices/${deviceId}/user`);
        await set(userRef, null);
        
        await new Promise(resolve => setTimeout(resolve, 1000));
        onDisconnect();
      } catch (error) {
        console.error('❌ Error disconnecting:', error);
        alert('Failed to disconnect device. Please try again.');
      }
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardHome healthData={healthData} deviceStatus={deviceStatus} history={history} onNavigate={setActiveTab} deviceId={deviceId} userId={user.uid} />;
      case 'health':
        return <HealthData healthData={healthData} history={history} onCommand={sendCommand} userId={user.uid} />;
      case 'tobby':
        return <TobbyAI 
          user={user} 
          webChatHistory={webChatHistory} 
          deviceChatHistory={deviceChatHistory}
          healthData={healthData}
        />;
      case 'messages':
        return <AdvancedDoctorMessages deviceId={deviceId} user={user} />;
      case 'appointments':
        return <PatientAppointments deviceId={deviceId} />;
      case 'emergency':
        return <EmergencySOS healthData={healthData} />;
      case 'settings':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">Settings</h2>
              <p className="text-slate-600 dark:text-slate-400">Manage your account and preferences</p>
            </div>
            
            {/* Data Debugger */}
            <DataDebugger deviceId={deviceId} userRole="patient" />
            
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Account</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{user.email}</p>
                </div>
                <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Device ID</p>
                  <div className="flex items-center gap-2">
                    <p className="font-mono text-sm text-slate-900 dark:text-slate-100">{deviceId}</p>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(deviceId);
                        alert('Device ID copied!');
                      }}
                      className="px-3 py-1 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Copy
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Share this with your doctor</p>
                </div>
                <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                  <button
                    onClick={handleDisconnectDevice}
                    className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors text-sm font-medium"
                  >
                    Disconnect Device
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex">
      {/* Sidebar */}
      <aside className={`fixed left-0 top-0 h-full bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 transition-all duration-300 z-40 ${
        sidebarOpen ? 'w-64' : 'w-20'
      }`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700">
            {sidebarOpen ? (
              <>
                <img 
                  src="/Medixlogo.svg" 
                  alt="MediX" 
                  className="h-14 w-auto max-w-[180px]"
                />
                <button 
                  onClick={() => setSidebarOpen(false)} 
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors flex-shrink-0"
                >
                  <X className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                </button>
              </>
            ) : (
              <button onClick={() => setSidebarOpen(true)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded mx-auto">
                <Menu className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              </button>
            )}
          </div>

          {/* Device Status */}
          {sidebarOpen && (
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-slate-50 to-white dark:from-slate-800 dark:to-slate-900">
              <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
                deviceStatus === 'online' 
                  ? 'bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800' 
                  : 'bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
              }`}>
                <div className="relative">
                  <Activity className={`w-4 h-4 ${deviceStatus === 'online' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`} />
                  {deviceStatus === 'online' && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <p className={`text-xs font-semibold ${deviceStatus === 'online' ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400'}`}>
                    TOBBY Device
                  </p>
                  <p className={`text-xs ${deviceStatus === 'online' ? 'text-emerald-600 dark:text-emerald-500' : 'text-slate-500'}`}>
                    {deviceStatus === 'online' ? 'Connected' : 'Disconnected'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 p-3 space-y-2 overflow-y-auto">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === 'dashboard'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/30'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:shadow-sm'
              }`}
            >
              <div className={`p-1.5 rounded-lg ${activeTab === 'dashboard' ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-700'}`}>
                <Home className="w-5 h-5 flex-shrink-0" />
              </div>
              {sidebarOpen && <span className="text-sm font-semibold">Dashboard</span>}
            </button>
            
            <button
              onClick={() => setActiveTab('health')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === 'health'
                  ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-lg shadow-emerald-500/30'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:shadow-sm'
              }`}
            >
              <div className={`p-1.5 rounded-lg ${activeTab === 'health' ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-700'}`}>
                <Heart className="w-5 h-5 flex-shrink-0" />
              </div>
              {sidebarOpen && <span className="text-sm font-semibold">Health Monitor</span>}
            </button>
            
            <button
              onClick={() => setActiveTab('appointments')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === 'appointments'
                  ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg shadow-purple-500/30'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:shadow-sm'
              }`}
            >
              <div className={`p-1.5 rounded-lg ${activeTab === 'appointments' ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-700'}`}>
                <Calendar className="w-5 h-5 flex-shrink-0" />
              </div>
              {sidebarOpen && <span className="text-sm font-semibold">Appointments</span>}
            </button>
            
            <button
              onClick={() => setActiveTab('messages')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === 'messages'
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-500/30'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:shadow-sm'
              }`}
            >
              <div className={`p-1.5 rounded-lg ${activeTab === 'messages' ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-700'}`}>
                <MessageSquare className="w-5 h-5 flex-shrink-0" />
              </div>
              {sidebarOpen && <span className="text-sm font-semibold">Messages</span>}
            </button>
            
            <button
              onClick={() => setActiveTab('tobby')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === 'tobby'
                  ? 'bg-gradient-to-r from-teal-600 to-teal-700 text-white shadow-lg shadow-teal-500/30'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:shadow-sm'
              }`}
            >
              <div className={`p-1.5 rounded-lg ${activeTab === 'tobby' ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-700'}`}>
                <Bot className="w-5 h-5 flex-shrink-0" />
              </div>
              {sidebarOpen && <span className="text-sm font-semibold">AI Assistant</span>}
            </button>
            
            <div className="pt-2 border-t border-slate-200 dark:border-slate-700 mt-2"></div>
            
            <button
              onClick={() => setActiveTab('emergency')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === 'emergency'
                  ? 'bg-gradient-to-r from-red-600 to-red-700 text-white shadow-lg shadow-red-500/30'
                  : 'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 hover:shadow-sm border-2 border-red-200 dark:border-red-800'
              }`}
            >
              <div className={`p-1.5 rounded-lg ${activeTab === 'emergency' ? 'bg-white/20' : 'bg-red-100 dark:bg-red-950/30'}`}>
                <Phone className="w-5 h-5 flex-shrink-0" />
              </div>
              {sidebarOpen && <span className="text-sm font-semibold">Emergency</span>}
            </button>
            
            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === 'settings'
                  ? 'bg-gradient-to-r from-slate-600 to-slate-700 text-white shadow-lg shadow-slate-500/30'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:shadow-sm'
              }`}
            >
              <div className={`p-1.5 rounded-lg ${activeTab === 'settings' ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-700'}`}>
                <Settings className="w-5 h-5 flex-shrink-0" />
              </div>
              {sidebarOpen && <span className="text-sm font-semibold">Settings</span>}
            </button>
          </nav>

          {/* User Profile */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-700 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900">
            <div className={`flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-slate-800 shadow-sm hover:shadow-md transition-all cursor-pointer border border-slate-200 dark:border-slate-700 ${!sidebarOpen && 'justify-center'}`}>
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-800 ${deviceStatus === 'online' ? 'bg-emerald-500' : 'bg-slate-400'}`}></div>
              </div>
              {sidebarOpen && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{user.displayName || user.email?.split('@')[0]}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${deviceStatus === 'online' ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                    Patient Account
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              {/* Search Bar */}
              <div className="flex-1 max-w-xl">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search health records, appointments..."
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm"
                  />
                </div>
              </div>

              {/* Right Actions */}
              <div className="flex items-center gap-3 ml-4">
                <button
                  onClick={toggleTheme}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                >
                  {theme === 'light' ? <Moon className="w-5 h-5 text-slate-600" /> : <Sun className="w-5 h-5 text-slate-400" />}
                </button>
                <button className="relative p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors">
                  <Bell className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                </button>
                <div className="relative">
                  <button
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-200 to-indigo-200 dark:from-slate-600 dark:to-slate-700 rounded-full flex items-center justify-center border-2 border-blue-300 dark:border-slate-600">
                      <User className="w-4 h-4 text-blue-800 dark:text-slate-300" />
                    </div>
                  </button>
                  {showProfileMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 py-1">
                      <button
                        onClick={() => signOut(auth)}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
