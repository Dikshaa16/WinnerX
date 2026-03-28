import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { auth, database } from '../firebase';
import { signOut } from 'firebase/auth';
import { ref, onValue, set, get } from 'firebase/database';
import {
  Users, Activity, AlertTriangle, TrendingUp, Heart, Thermometer,
  Wind, LogOut, Search, Phone, MessageSquare,
  ChevronRight, Sun, Moon, BarChart3, Bell, User, Menu, X,
  Home, Calendar, Settings, ArrowUp, Shield
} from 'lucide-react';
import { format } from 'date-fns';
import PatientDetailView from './PatientDetailView';
import AdvancedAnalytics from './AdvancedAnalytics';
import AdvancedMessagingSystem from './AdvancedMessagingSystem';
import DoctorCalendar from './DoctorCalendar';
import DoctorSettings from './DoctorSettings';
import FixPatientData from './FixPatientData';

export default function DoctorDashboard({ user, theme, toggleTheme }) {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRisk, setFilterRisk] = useState('all');
  const [linkCode, setLinkCode] = useState('');
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkingError, setLinkingError] = useState('');
  const [linkingSuccess, setLinkingSuccess] = useState(false);
  const [isLinking, setIsLinking] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMessaging, setShowMessaging] = useState(false);
  const [messagingPatient, setMessagingPatient] = useState(null);
  const [clinicalAlerts, setClinicalAlerts] = useState([]);

  useEffect(() => {
    loadDoctorPatients();
    loadAlerts();
    loadClinicalAlerts();
  }, [user.uid]);

  // Handle call patient
  const handleCall = (patient) => {
    alert(`📞 Calling ${patient.name}...\n\nPhone: +91-XXXX-XXXX\n\nIn production, this would:\n- Initiate a call via Vapi AI\n- Use Twilio for voice calls\n- Log the call in patient records`);
  };

  // Handle message patient
  const handleMessage = (patient) => {
    setMessagingPatient(patient);
    setShowMessaging(true);
  };

  const loadDoctorPatients = () => {
    const doctorPatientsRef = ref(database, `doctor_patients/${user.uid}`);
    
    onValue(doctorPatientsRef, async (snapshot) => {
      const patientIds = snapshot.val() || [];
      const patientData = [];

      for (const patientId of patientIds) {
        const deviceRef = ref(database, `devices/${patientId}`);
        const deviceSnapshot = await get(deviceRef);
        
        if (deviceSnapshot.exists()) {
          const device = deviceSnapshot.val();
          const healthData = device.health_data?.current || {};
          const userInfo = device.user || {};
          
          // Load clinical analysis data
          const clinicalRef = ref(database, `users/${patientId}/clinical_analysis`);
          const clinicalSnapshot = await get(clinicalRef);
          let clinicalData = null;
          if (clinicalSnapshot.exists()) {
            const allClinical = clinicalSnapshot.val();
            clinicalData = Object.values(allClinical).sort((a, b) => b.timestamp - a.timestamp)[0];
          }
          
          // Try to get actual user name and email from users collection
          let userName = 'Patient';
          let userEmail = userInfo.email || '';
          
          // FIRST: Try to get from device.user directly (most recent data)
          if (userInfo.displayName) {
            userName = userInfo.displayName;
          }
          
          // SECOND: Try to get from users collection using userId
          if (userInfo.userId) {
            const userRef = ref(database, `users/${userInfo.userId}`);
            const userSnapshot = await get(userRef);
            if (userSnapshot.exists()) {
              const userData = userSnapshot.val();
              // Only override if we don't have a name yet OR if users collection has better data
              if (userName === 'Patient' || userData.displayName) {
                userName = userData.displayName || userData.name || userData.email?.split('@')[0] || userName;
              }
              if (!userEmail && userData.email) {
                userEmail = userData.email;
              }
            }
          }
          
          // THIRD: Fallback to email from userInfo
          if (!userEmail && userInfo.email) {
            userEmail = userInfo.email;
          }
          
          // FOURTH: If still no name but have email, use email prefix
          if (userName === 'Patient' && userEmail) {
            userName = userEmail.split('@')[0];
          }
          
          // FIFTH: Final fallback - use device ID as identifier
          if (userName === 'Patient' && !userEmail) {
            userName = `Patient (${patientId})`;
          }
          
          console.log(`Patient ${patientId}:`, { userName, userEmail, userInfo }); // Debug log
          
          patientData.push({
            id: patientId,
            name: userName,
            email: userEmail,
            healthData: healthData,
            clinicalData: clinicalData,
            risk: calculateRisk(healthData, clinicalData),
            status: device.status?.online ? 'online' : 'offline',
            lastUpdate: healthData.timestamp || Date.now()
          });
        }
      }

      // Sort by risk level
      patientData.sort((a, b) => {
        const riskOrder = { HIGH: 0, MEDIUM: 1, NORMAL: 2 };
        return riskOrder[a.risk] - riskOrder[b.risk];
      });

      setPatients(patientData);
    });
  };

  const loadAlerts = () => {
    const alertsRef = ref(database, `doctor_alerts/${user.uid}`);
    onValue(alertsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const alertArray = Object.values(data)
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, 10);
        setAlerts(alertArray);
      }
    });
  };

  const loadClinicalAlerts = () => {
    // Load clinical alerts from all patients
    const doctorPatientsRef = ref(database, `doctor_patients/${user.uid}`);
    onValue(doctorPatientsRef, async (snapshot) => {
      const patientIds = snapshot.val() || [];
      const allClinicalAlerts = [];

      for (const patientId of patientIds) {
        const alertsRef = ref(database, `users/${patientId}/clinical_alerts`);
        const alertSnapshot = await get(alertsRef);
        
        if (alertSnapshot.exists()) {
          const alerts = alertSnapshot.val();
          Object.values(alerts).forEach(alert => {
            allClinicalAlerts.push({
              ...alert,
              patientId: patientId
            });
          });
        }
      }

      // Sort by timestamp and take most recent
      allClinicalAlerts.sort((a, b) => b.timestamp - a.timestamp);
      setClinicalAlerts(allClinicalAlerts.slice(0, 10));
    });
  };

  const calculateRisk = (data, clinicalData) => {
    if (!data.heartRate) return 'NORMAL';
    
    // Prioritize MEWS score if available
    if (clinicalData?.mews) {
      if (clinicalData.mews >= 5) return 'HIGH';
      if (clinicalData.mews >= 3) return 'MEDIUM';
    }
    
    // Fallback to basic vital checks
    if (data.spO2 < 90 || data.heartRate > 120 || data.heartRate < 50) {
      return 'HIGH';
    }
    if (data.temperature > 37.5 || data.spO2 < 95 || data.heartRate > 100) {
      return 'MEDIUM';
    }
    return 'NORMAL';
  };

  const linkPatient = async () => {
    if (!linkCode.trim()) {
      setLinkingError('Please enter a Device ID');
      return;
    }
    
    setIsLinking(true);
    setLinkingError('');
    setLinkingSuccess(false);
    
    try {
      const deviceIdTrimmed = linkCode.trim();
      
      // Add to doctor's patient list (skip device existence check for now)
      const doctorPatientsRef = ref(database, `doctor_patients/${user.uid}`);
      const snapshot = await get(doctorPatientsRef);
      const currentPatients = snapshot.val() || [];
      
      if (currentPatients.includes(deviceIdTrimmed)) {
        setLinkingError('This patient is already linked to your account.');
        setIsLinking(false);
        return;
      }
      
      await set(doctorPatientsRef, [...currentPatients, deviceIdTrimmed]);
      
      setLinkingSuccess(true);
      setLinkCode('');
      
      // Close modal after 1.5 seconds
      setTimeout(() => {
        setShowLinkModal(false);
        setLinkingSuccess(false);
      }, 1500);
      
    } catch (error) {
      console.error('Error linking patient:', error);
      setLinkingError(`Failed to link patient: ${error.message}`);
    } finally {
      setIsLinking(false);
    }
  };

  const filteredPatients = patients.filter(patient => {
    const matchesSearch = patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         patient.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterRisk === 'all' || patient.risk === filterRisk;
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: patients.length,
    high: patients.filter(p => p.risk === 'HIGH').length,
    medium: patients.filter(p => p.risk === 'MEDIUM').length,
    normal: patients.filter(p => p.risk === 'NORMAL').length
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

          {/* Navigation */}
          <nav className="flex-1 p-3 space-y-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <Home className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && <span className="text-sm font-medium">Dashboard</span>}
            </button>
            <button
              onClick={() => setActiveTab('patients')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                activeTab === 'patients'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <Users className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && <span className="text-sm font-medium">Patients</span>}
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                activeTab === 'analytics'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <BarChart3 className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && <span className="text-sm font-medium">Analytics</span>}
            </button>
            <button
              onClick={() => setActiveTab('messages')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                activeTab === 'messages'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <MessageSquare className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && <span className="text-sm font-medium">Messages</span>}
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                activeTab === 'calendar'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <Calendar className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && <span className="text-sm font-medium">Calendar</span>}
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                activeTab === 'settings'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <Settings className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && <span className="text-sm font-medium">Settings</span>}
            </button>
          </nav>

          {/* User Profile */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-700">
            <div className={`flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer ${!sidebarOpen && 'justify-center'}`}>
              <div className="w-8 h-8 bg-gradient-to-br from-blue-200 to-indigo-200 dark:from-slate-600 dark:to-slate-700 rounded-full flex items-center justify-center border-2 border-blue-300 dark:border-slate-600">
                <User className="w-4 h-4 text-blue-800 dark:text-slate-300" />
              </div>
              {sidebarOpen && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">Dr. {user.email?.split('@')[0]}</p>
                  <p className="text-xs text-slate-500 truncate">Healthcare Provider</p>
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
                    placeholder="Search patients, records, appointments..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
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
                  {alerts.length > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-600 rounded-full"></span>
                  )}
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
          {activeTab === 'analytics' ? (
            <AdvancedAnalytics patients={patients} />
          ) : activeTab === 'calendar' ? (
            <DoctorCalendar patients={patients} />
          ) : activeTab === 'settings' ? (
            <DoctorSettings user={user} theme={theme} toggleTheme={toggleTheme} />
          ) : activeTab === 'messages' ? (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">Messages</h2>
                <p className="text-slate-600 dark:text-slate-400">Communicate with your patients</p>
              </div>
              {patients.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {patients.map((patient) => (
                    <div
                      key={patient.id}
                      onClick={() => handleMessage(patient)}
                      className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700 cursor-pointer hover:shadow-lg transition-all"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-200 to-indigo-200 dark:from-slate-600 dark:to-slate-700 rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-blue-800 dark:text-slate-300" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-slate-100 capitalize">{patient.name}</p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">{patient.email}</p>
                        </div>
                      </div>
                      <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
                        <MessageSquare className="w-4 h-4" />
                        Open Chat
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white dark:bg-slate-800 rounded-xl p-12 text-center border border-slate-200 dark:border-slate-700">
                  <MessageSquare className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 dark:text-slate-400 mb-4">No patients to message</p>
                  <button
                    onClick={() => setShowLinkModal(true)}
                    className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                  >
                    Add Your First Patient
                  </button>
                </div>
              )}
            </div>
          ) : activeTab === 'dashboard' ? (
            <>
              {/* Dashboard Overview */}
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">Dashboard Overview</h2>
                <p className="text-slate-600 dark:text-slate-400">Welcome back, Dr. {user.email?.split('@')[0]}</p>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                {/* Total Patients */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-950/30 rounded-lg flex items-center justify-center">
                      <Users className="w-6 h-6 text-blue-700 dark:text-blue-400" />
                    </div>
                    <div className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 text-sm">
                      <ArrowUp className="w-4 h-4" />
                      <span className="font-medium">12%</span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Total Patients</p>
                  <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">{stats.total}</p>
                  <p className="text-xs text-slate-500 mt-2">Active monitoring</p>
                </div>

                {/* High Risk */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border-2 border-red-200 dark:border-red-800 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-red-100 dark:bg-red-950/30 rounded-lg flex items-center justify-center">
                      <AlertTriangle className="w-6 h-6 text-red-700 dark:text-red-400" />
                    </div>
                    {stats.high > 0 && (
                      <div className="flex items-center gap-1 text-red-700 dark:text-red-400 text-sm">
                        <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
                        <span className="font-medium">Urgent</span>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">High Risk</p>
                  <p className="text-3xl font-bold text-red-700 dark:text-red-400">{stats.high}</p>
                  <p className="text-xs text-slate-500 mt-2">Requires attention</p>
                </div>

                {/* Medium Risk */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-amber-200 dark:border-amber-800 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-amber-100 dark:bg-amber-950/30 rounded-lg flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-amber-700 dark:text-amber-400" />
                    </div>
                    <div className="flex items-center gap-1 text-amber-700 dark:text-amber-400 text-sm">
                      <span className="font-medium">Monitor</span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Medium Risk</p>
                  <p className="text-3xl font-bold text-amber-700 dark:text-amber-400">{stats.medium}</p>
                  <p className="text-xs text-slate-500 mt-2">Watch closely</p>
                </div>

                {/* Normal */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-emerald-200 dark:border-emerald-800 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/30 rounded-lg flex items-center justify-center">
                      <Activity className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
                    </div>
                    <div className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 text-sm">
                      <span className="font-medium">Stable</span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Normal</p>
                  <p className="text-3xl font-bold text-emerald-700 dark:text-emerald-400">{stats.normal}</p>
                  <p className="text-xs text-slate-500 mt-2">Healthy vitals</p>
                </div>
              </div>

              {/* Quick Overview Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Alerts */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-red-700 dark:text-red-400" />
                    Recent Alerts
                  </h3>
                  <div className="space-y-3">
                    {alerts.length > 0 ? (
                      alerts.slice(0, 3).map((alert, index) => (
                        <div
                          key={index}
                          className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <p className="font-semibold text-red-700 dark:text-red-400 text-sm">{alert.patientName}</p>
                            <span className="text-xs text-slate-500">
                              {format(new Date(alert.timestamp), 'HH:mm')}
                            </span>
                          </div>
                          <p className="text-sm text-slate-700 dark:text-slate-300">{alert.message}</p>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-6">
                        <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-950/20 rounded-full flex items-center justify-center mx-auto mb-2">
                          <Activity className="w-5 h-5 text-emerald-700" />
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400">No critical alerts</p>
                        <p className="text-xs text-slate-500 mt-1">All patients stable</p>
                      </div>
                    )}
                  </div>
                  {alerts.length > 3 && (
                    <button
                      onClick={() => setActiveTab('patients')}
                      className="mt-4 w-full text-center text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      View all alerts →
                    </button>
                  )}
                </div>

                {/* Clinical Alerts - NEW INDUSTRY FEATURE */}
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 rounded-xl p-6 border-2 border-purple-200 dark:border-purple-800 shadow-sm">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-2">
                    <Shield className="w-5 h-5 text-purple-700 dark:text-purple-400" />
                    Clinical Alerts
                    <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full font-semibold">NEW</span>
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">MEWS, HRV & Pattern Detection</p>
                  <div className="space-y-3">
                    {clinicalAlerts.length > 0 ? (
                      clinicalAlerts.slice(0, 3).map((alert, index) => (
                        <div
                          key={index}
                          className={`p-3 rounded-lg border ${
                            alert.severity === 'CRITICAL' ? 'bg-red-50 dark:bg-red-950/20 border-red-300 dark:border-red-800' :
                            alert.severity === 'WARNING' ? 'bg-yellow-50 dark:bg-yellow-950/20 border-yellow-300 dark:border-yellow-800' :
                            'bg-blue-50 dark:bg-blue-950/20 border-blue-300 dark:border-blue-800'
                          }`}
                        >
                          <div className="flex items-start justify-between mb-1">
                            <p className="font-semibold text-xs uppercase tracking-wide">{alert.type}</p>
                            <span className="text-xs text-slate-500">
                              {format(new Date(alert.timestamp), 'HH:mm')}
                            </span>
                          </div>
                          <p className="text-sm text-slate-700 dark:text-slate-300">{alert.message}</p>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-6">
                        <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-950/20 rounded-full flex items-center justify-center mx-auto mb-2">
                          <Shield className="w-5 h-5 text-emerald-700" />
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400">No clinical alerts</p>
                        <p className="text-xs text-slate-500 mt-1">All vitals normal</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* High Risk Patients */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5 text-red-700 dark:text-red-400" />
                    High Risk Patients
                  </h3>
                  <div className="space-y-3">
                    {patients.filter(p => p.risk === 'HIGH').length > 0 ? (
                      patients.filter(p => p.risk === 'HIGH').slice(0, 3).map((patient) => (
                        <div
                          key={patient.id}
                          onClick={() => {
                            setSelectedPatient(patient);
                            setActiveTab('patients');
                          }}
                          className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg cursor-pointer hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-slate-100 capitalize">{patient.name}</p>
                              <p className="text-xs text-slate-600 dark:text-slate-400">{patient.email}</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-slate-400" />
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-6">
                        <p className="text-sm text-slate-600 dark:text-slate-400">No high-risk patients</p>
                      </div>
                    )}
                  </div>
                  {patients.filter(p => p.risk === 'HIGH').length > 3 && (
                    <button
                      onClick={() => setActiveTab('patients')}
                      className="mt-4 w-full text-center text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      View all high-risk patients →
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : activeTab === 'patients' ? (
            <>
              {/* Page Header */}
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">Patient Management</h2>
                <p className="text-slate-600 dark:text-slate-400">Monitor and manage all your patients</p>
              </div>

              {/* Patients Section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Patient List */}
                <div className="lg:col-span-2 space-y-4">
                  {/* Controls */}
                  <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div className="flex flex-col sm:flex-row gap-3">
                      <select
                        value={filterRisk}
                        onChange={(e) => setFilterRisk(e.target.value)}
                        className="px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm"
                      >
                        <option value="all">All Risk Levels</option>
                        <option value="HIGH">High Risk</option>
                        <option value="MEDIUM">Medium Risk</option>
                        <option value="NORMAL">Normal</option>
                      </select>
                      <button
                        onClick={() => setShowLinkModal(true)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap text-sm font-medium shadow-sm"
                      >
                        + Add Patient
                      </button>
                    </div>
                  </div>

                  {/* Patient Cards */}
                  <div className="space-y-3">
                    {filteredPatients.map((patient) => (
                      <div
                        key={patient.id}
                        onClick={() => setSelectedPatient(patient)}
                        className={`bg-white dark:bg-slate-800 rounded-xl p-5 border-2 cursor-pointer hover:shadow-lg transition-all ${
                          selectedPatient?.id === patient.id ? 'ring-2 ring-blue-600 border-blue-600' : 'border-slate-200 dark:border-slate-700'
                        } ${
                          patient.risk === 'HIGH' ? 'hover:border-red-300 dark:hover:border-red-700' :
                          patient.risk === 'MEDIUM' ? 'hover:border-amber-300 dark:hover:border-amber-700' :
                          'hover:border-emerald-300 dark:hover:border-emerald-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 flex-1">
                            {/* Avatar */}
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 ${
                              patient.risk === 'HIGH' ? 'bg-red-100 dark:bg-red-950/30 border-red-300 dark:border-red-800' :
                              patient.risk === 'MEDIUM' ? 'bg-amber-100 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800' :
                              'bg-emerald-100 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                            }`}>
                              <User className={`w-6 h-6 ${
                                patient.risk === 'HIGH' ? 'text-red-700 dark:text-red-400' :
                                patient.risk === 'MEDIUM' ? 'text-amber-700 dark:text-amber-400' :
                                'text-emerald-700 dark:text-emerald-400'
                              }`} />
                            </div>

                            {/* Patient Info */}
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold text-slate-900 dark:text-slate-100 capitalize">
                                  {patient.name}
                                </h3>
                                <span className={`w-2 h-2 rounded-full ${
                                  patient.status === 'online' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                                }`} />
                                {patient.clinicalData?.mews >= 5 && (
                                  <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full font-semibold">
                                    MEWS {patient.clinicalData.mews}
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">{patient.email || 'No email'}</p>
                              
                              {/* Show Fix button if name shows as "Patient (deviceId)" */}
                              {patient.name.startsWith('Patient (') && (
                                <div className="mt-2">
                                  <FixPatientData 
                                    deviceId={patient.id} 
                                    onFixed={() => loadDoctorPatients()}
                                  />
                                </div>
                              )}
                              
                              {/* Vitals */}
                              <div className="flex items-center gap-4 text-sm">
                                <span className="flex items-center gap-1.5">
                                  <Heart className="w-4 h-4 text-rose-700 dark:text-rose-400" />
                                  <span className="text-slate-700 dark:text-slate-300">{patient.healthData.heartRate || 0}</span>
                                  <span className="text-slate-500 text-xs">bpm</span>
                                </span>
                                <span className="flex items-center gap-1.5">
                                  <Wind className="w-4 h-4 text-sky-700 dark:text-sky-400" />
                                  <span className="text-slate-700 dark:text-slate-300">{patient.healthData.spO2 || 0}</span>
                                  <span className="text-slate-500 text-xs">%</span>
                                </span>
                                <span className="flex items-center gap-1.5">
                                  <Thermometer className="w-4 h-4 text-orange-700 dark:text-orange-400" />
                                  <span className="text-slate-700 dark:text-slate-300">{patient.healthData.temperature || 0}</span>
                                  <span className="text-slate-500 text-xs">°C</span>
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Right Side */}
                          <div className="flex flex-col items-end gap-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              patient.risk === 'HIGH' ? 'bg-red-100 dark:bg-red-950/30 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-900' :
                              patient.risk === 'MEDIUM' ? 'bg-amber-100 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900' :
                              'bg-emerald-100 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900'
                            }`}>
                              {patient.risk}
                            </span>
                            <span className="text-xs text-slate-500">
                              {format(new Date(patient.lastUpdate), 'HH:mm')}
                            </span>
                            <ChevronRight className="w-5 h-5 text-slate-400" />
                          </div>
                        </div>
                      </div>
                    ))}

                    {filteredPatients.length === 0 && (
                      <div className="bg-white dark:bg-slate-800 rounded-xl p-12 text-center border border-slate-200 dark:border-slate-700 shadow-sm">
                        <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Users className="w-8 h-8 text-slate-400" />
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 mb-4">No patients found</p>
                        <button
                          onClick={() => setShowLinkModal(true)}
                          className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                        >
                          Add Your First Patient
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Sidebar - Alerts & Info */}
                <div className="space-y-4">
                  {/* Critical Alerts */}
                  <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-red-700 dark:text-red-400" />
                      Critical Alerts
                    </h2>
                    <div className="space-y-3">
                      {alerts.length > 0 ? (
                        alerts.slice(0, 5).map((alert, index) => (
                          <div
                            key={index}
                            className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg"
                          >
                            <div className="flex items-start justify-between mb-2">
                              <p className="font-semibold text-red-700 dark:text-red-400 text-sm">{alert.patientName}</p>
                              <span className="text-xs text-slate-500">
                                {format(new Date(alert.timestamp), 'HH:mm')}
                              </span>
                            </div>
                            <p className="text-sm text-slate-700 dark:text-slate-300">{alert.message}</p>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-6">
                          <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-950/20 rounded-full flex items-center justify-center mx-auto mb-2">
                            <Activity className="w-5 h-5 text-emerald-700" />
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-400">No critical alerts</p>
                          <p className="text-xs text-slate-500 mt-1">All patients stable</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Selected Patient Quick Info */}
                  {selectedPatient && (
                    <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">
                        Quick Actions
                      </h2>
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Selected Patient</p>
                          <p className="font-semibold text-slate-900 dark:text-slate-100 capitalize">{selectedPatient.name}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <button 
                            onClick={() => handleCall(selectedPatient)}
                            className="flex flex-col items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            <Phone className="w-5 h-5" />
                            <span className="text-xs">Call</span>
                          </button>
                          <button 
                            onClick={() => handleMessage(selectedPatient)}
                            className="flex flex-col items-center justify-center gap-2 px-4 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                          >
                            <MessageSquare className="w-5 h-5" />
                            <span className="text-xs">Chat</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : null}
        </main>
      </div>

      {/* Patient Detail Modal */}
      <AnimatePresence>
        {selectedPatient && (
          <PatientDetailView
            patient={selectedPatient}
            onClose={() => setSelectedPatient(null)}
          />
        )}
      </AnimatePresence>

      {/* Link Patient Modal */}
      {showLinkModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                Link New Patient
              </h3>
              <button
                onClick={() => {
                  setShowLinkModal(false);
                  setLinkCode('');
                  setLinkingError('');
                  setLinkingSuccess(false);
                }}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              </button>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
              Enter the patient's Device ID to start monitoring their health data
            </p>
            
            <input
              type="text"
              placeholder="Enter Device ID (e.g., ABC123)"
              value={linkCode}
              onChange={(e) => {
                setLinkCode(e.target.value);
                setLinkingError('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') linkPatient();
              }}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 mb-4 text-slate-900 dark:text-slate-100"
              disabled={isLinking}
            />
            
            {linkingError && (
              <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-sm text-red-700 dark:text-red-400">{linkingError}</p>
              </div>
            )}
            
            {linkingSuccess && (
              <div className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                <p className="text-sm text-emerald-700 dark:text-emerald-400">✅ Patient linked successfully!</p>
              </div>
            )}
            
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowLinkModal(false);
                  setLinkCode('');
                  setLinkingError('');
                  setLinkingSuccess(false);
                }}
                className="flex-1 px-4 py-2.5 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-sm font-medium"
                disabled={isLinking}
              >
                Cancel
              </button>
              <button
                onClick={linkPatient}
                disabled={isLinking || !linkCode.trim()}
                className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm font-medium shadow-sm"
              >
                {isLinking ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Linking...
                  </>
                ) : (
                  'Link Patient'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Messaging System */}
      {showMessaging && messagingPatient && (
        <AdvancedMessagingSystem
          patient={messagingPatient}
          onClose={() => {
            setShowMessaging(false);
            setMessagingPatient(null);
          }}
          onSent={() => {
            // Message sent successfully
          }}
        />
      )}
    </div>
  );
}
