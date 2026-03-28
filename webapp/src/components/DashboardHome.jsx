import { motion } from 'framer-motion';
import {
  FileText,
  Activity,
  Bell,
  Download,
  Clock,
  Heart,
  TrendingUp,
  AlertTriangle,
  Droplet,
  Wind,
  Thermometer
} from 'lucide-react';
import { format } from 'date-fns';
import PhoneSupport from './PhoneSupport';
import ClinicalSummaryCard from './ClinicalSummaryCard';

export default function DashboardHome({ healthData, deviceStatus, history, onNavigate, deviceId, userId }) {
  const healthMetrics = [
    { 
      label: 'Heart Rate', 
      value: `${healthData.heartRate || 0} bpm`, 
      trend: 'stable', 
      icon: Heart, 
      color: 'text-red-600',
      bg: 'bg-red-50 dark:bg-red-950/20',
      border: 'border-red-200 dark:border-red-800'
    },
    { 
      label: 'Blood Oxygen', 
      value: `${healthData.spO2 || 0}%`, 
      trend: 'stable', 
      icon: Wind, 
      color: 'text-teal-600',
      bg: 'bg-teal-50 dark:bg-teal-950/20',
      border: 'border-teal-200 dark:border-teal-800'
    },
    { 
      label: 'Temperature', 
      value: `${healthData.temperature || 0}°C`, 
      trend: 'stable', 
      icon: Thermometer, 
      color: 'text-orange-600',
      bg: 'bg-orange-50 dark:bg-orange-950/20',
      border: 'border-orange-200 dark:border-orange-800'
    },
    { 
      label: 'Blood Pressure', 
      value: '120/80', 
      trend: 'down', 
      icon: Droplet, 
      color: 'text-blue-600',
      bg: 'bg-blue-50 dark:bg-blue-950/20',
      border: 'border-blue-200 dark:border-blue-800'
    },
  ];

  const recentReadings = history.slice(0, 5);

  const notifications = [
    {
      id: 1,
      title: 'Device Connected',
      message: `Your health monitor is ${deviceStatus === 'online' ? 'online' : 'offline'} and syncing data`,
      time: 'Just now',
      type: 'device',
      read: false,
    },
    {
      id: 2,
      title: 'Health Data Updated',
      message: 'New vital signs recorded successfully',
      time: '5 minutes ago',
      type: 'health',
      read: false,
    },
    {
      id: 3,
      title: 'AI Assistant Ready',
      message: 'AI Assistant is ready to answer your health questions',
      time: '1 hour ago',
      type: 'ai',
      read: true,
    },
  ];

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Enhanced Header with Medical Illustration */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-teal-600 to-blue-700 rounded-2xl p-8 mb-8 shadow-xl">
          <div className="relative z-10">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-4xl font-bold text-white mb-2">Welcome back! 👋</h1>
                <p className="text-blue-100 text-lg">Here's your health overview for today</p>
              </div>
              <button
                onClick={() => onNavigate('health')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-blue-600 rounded-xl hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl font-semibold"
              >
                <Activity className="w-5 h-5" />
                View Full Health Report
              </button>
            </div>
          </div>
          {/* Decorative medical illustration */}
          <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10">
            <svg viewBox="0 0 200 200" className="h-full w-full">
              <circle cx="100" cy="100" r="80" fill="white" opacity="0.3"/>
              <path d="M100 40 L100 160 M40 100 L160 100" stroke="white" strokeWidth="8" strokeLinecap="round"/>
            </svg>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Enhanced Health Metrics with Gradients */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {healthMetrics.map((metric, index) => (
                <motion.div
                  key={metric.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <div className={`relative overflow-hidden bg-gradient-to-br ${metric.bg} border-2 ${metric.border} rounded-2xl p-5 hover:shadow-xl transition-all duration-300 group cursor-pointer`}>
                    {/* Animated background effect */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-3">
                        <div className={`p-2.5 rounded-xl bg-white/80 dark:bg-slate-800/80 shadow-sm`}>
                          <metric.icon className={`w-6 h-6 ${metric.color}`} />
                        </div>
                        <TrendingUp
                          className={`w-5 h-5 ${
                            metric.trend === 'up'
                              ? 'text-red-500'
                              : metric.trend === 'down'
                              ? 'text-green-500'
                              : 'text-gray-400'
                          }`}
                        />
                      </div>
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 uppercase tracking-wide">{metric.label}</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{metric.value}</p>
                      <div className="mt-2 h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div className={`h-full ${metric.color.replace('text-', 'bg-')} rounded-full`} style={{width: '75%'}}></div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Device Status Card */}
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  <Activity className="w-6 h-6 text-teal-600" />
                  Device Status
                </h2>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${deviceStatus === 'online' ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {deviceStatus === 'online' ? 'Online' : 'Offline'}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-gradient-to-br from-teal-50 to-blue-50 dark:from-teal-950/20 dark:to-blue-950/20 rounded-lg border border-teal-200 dark:border-teal-800">
                  <Activity className="w-8 h-8 text-teal-600 mb-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">Status</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-gray-100 capitalize">{deviceStatus}</p>
                </div>
                <div className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <Clock className="w-8 h-8 text-blue-600 mb-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">Last Update</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-gray-100">
                    {healthData.timestamp ? format(new Date(healthData.timestamp), 'HH:mm') : '--:--'}
                  </p>
                </div>
                <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 rounded-lg border border-purple-200 dark:border-purple-800">
                  <FileText className="w-8 h-8 text-purple-600 mb-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">Records</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{history.length}</p>
                </div>
              </div>
            </div>

            {/* Recent Readings */}
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  <FileText className="w-6 h-6 text-blue-600" />
                  Recent Readings
                </h2>
                <button
                  onClick={() => onNavigate('health')}
                  className="text-sm text-teal-600 hover:text-teal-700 font-medium"
                >
                  View All
                </button>
              </div>
              <div className="space-y-3">
                {recentReadings.length > 0 ? (
                  recentReadings.map((reading, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-800 dark:to-blue-950/20 rounded-xl hover:shadow-md transition-all border border-gray-200 dark:border-gray-700"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
                          <Heart className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-gray-100">
                            {reading.heartRate} bpm • {reading.spO2}% • {reading.temperature.toFixed(1)}°C
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {format(new Date(reading.timestamp), 'MMM dd, HH:mm')}
                          </p>
                        </div>
                      </div>
                      <button className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors">
                        <Download className="w-4 h-4 text-blue-600" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    {/* Medical illustration for empty state */}
                    <div className="relative mb-6">
                      <div className="absolute inset-0 bg-blue-500/10 rounded-full blur-3xl"></div>
                      <div className="relative w-32 h-32 mx-auto bg-gradient-to-br from-blue-100 to-teal-100 dark:from-blue-900/30 dark:to-teal-900/30 rounded-full flex items-center justify-center">
                        <Activity className="w-16 h-16 text-blue-600 dark:text-blue-400" />
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                      No Health Data Yet
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      Connect your TOBBY device to start tracking your vitals
                    </p>
                    <button
                      onClick={() => onNavigate('health')}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-semibold shadow-lg"
                    >
                      <Activity className="w-5 h-5" />
                      Start Monitoring
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Clinical Summary Card - NEW INDUSTRY FEATURE */}
            <ClinicalSummaryCard 
              userId={userId}
              onViewDetails={() => onNavigate('health')}
            />
            
            {/* Enhanced Device ID Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative overflow-hidden bg-gradient-to-br from-teal-500 via-blue-600 to-purple-600 rounded-2xl p-6 text-white shadow-2xl"
            >
              {/* Animated background pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 left-0 w-40 h-40 bg-white rounded-full -translate-x-1/2 -translate-y-1/2"></div>
                <div className="absolute bottom-0 right-0 w-40 h-40 bg-white rounded-full translate-x-1/2 translate-y-1/2"></div>
              </div>
              
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                    <Activity className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold">Your Device ID</h3>
                </div>
                
                <div className="bg-white/20 backdrop-blur-md rounded-xl p-4 mb-4 border border-white/30">
                  <p className="text-xs text-teal-100 mb-2 font-medium">Share this with your doctor:</p>
                  <p className="font-mono text-2xl font-bold tracking-wider break-all">{deviceId}</p>
                </div>
                
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(deviceId);
                    alert('✅ Device ID copied to clipboard!\n\nShare this with your doctor so they can monitor your health.');
                  }}
                  className="w-full bg-white text-blue-600 hover:bg-blue-50 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Copy Device ID
                </button>
                
                <p className="text-xs text-center text-teal-100 mt-3 font-medium">
                  🔒 Your doctor needs this to monitor your health securely
                </p>
              </div>
            </motion.div>
            
            {/* Phone Support Card */}
            <PhoneSupport deviceId={deviceId} />
            
            {/* Enhanced Quick Actions */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-200 dark:border-slate-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-5 flex items-center gap-2">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <Activity className="w-5 h-5 text-blue-600" />
                </div>
                Quick Actions
              </h2>
              <div className="space-y-3">
                <button
                  onClick={() => onNavigate('health')}
                  className="w-full group relative overflow-hidden flex items-center gap-4 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 hover:from-emerald-100 hover:to-teal-100 dark:hover:from-emerald-950/30 dark:hover:to-teal-950/30 rounded-xl transition-all text-left border-2 border-emerald-200 dark:border-emerald-800 hover:shadow-lg"
                >
                  <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform">
                    <Activity className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-900 dark:text-gray-100">Health Monitoring</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">View detailed analytics & trends</p>
                  </div>
                  <svg className="w-5 h-5 text-emerald-600 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
                
                <button
                  onClick={() => onNavigate('tobby')}
                  className="w-full group relative overflow-hidden flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 hover:from-blue-100 hover:to-indigo-100 dark:hover:from-blue-950/30 dark:hover:to-indigo-950/30 rounded-xl transition-all text-left border-2 border-blue-200 dark:border-blue-800 hover:shadow-lg"
                >
                  <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform">
                    <Activity className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-900 dark:text-gray-100">AI Assistant</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Chat with TOBBY AI for health insights</p>
                  </div>
                  <svg className="w-5 h-5 text-blue-600 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
                
                <button
                  onClick={() => onNavigate('emergency')}
                  className="w-full group relative overflow-hidden flex items-center gap-4 p-4 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950/20 dark:to-orange-950/20 hover:from-red-100 hover:to-orange-100 dark:hover:from-red-950/30 dark:hover:to-orange-950/30 rounded-xl transition-all text-left border-2 border-red-200 dark:border-red-800 hover:shadow-lg"
                >
                  <div className="p-3 bg-gradient-to-br from-red-500 to-orange-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform">
                    <AlertTriangle className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-900 dark:text-gray-100">Emergency</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">24/7 emergency services & support</p>
                  </div>
                  <svg className="w-5 h-5 text-red-600 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Notifications */}
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2 mb-6">
                <Bell className="w-5 h-5 text-orange-600" />
                Notifications
                <span className="ml-auto inline-flex items-center justify-center w-6 h-6 text-xs font-semibold text-white bg-red-600 rounded-full">
                  {notifications.filter((n) => !n.read).length}
                </span>
              </h2>
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-3 rounded-lg border transition-colors ${
                      notification.read
                        ? 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                        : 'bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800'
                    }`}
                  >
                    <div className="flex items-start gap-2 mb-2">
                      {notification.type === 'device' && (
                        <Activity className="w-4 h-4 text-teal-600 mt-0.5" />
                      )}
                      {notification.type === 'health' && (
                        <Heart className="w-4 h-4 text-red-600 mt-0.5" />
                      )}
                      {notification.type === 'ai' && (
                        <Activity className="w-4 h-4 text-blue-600 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <h4 className="font-semibold text-sm text-gray-900 dark:text-gray-100">
                          {notification.title}
                        </h4>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{notification.message}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">{notification.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Emergency Help Card */}
            <div className="bg-gradient-to-br from-red-500 to-red-600 text-white rounded-xl p-6 shadow-lg">
              <h3 className="font-semibold mb-4">Need Immediate Help?</h3>
              <div className="space-y-2">
                <button
                  onClick={() => onNavigate('emergency')}
                  className="w-full flex items-center gap-2 justify-center px-4 py-3 bg-white text-red-600 rounded-lg hover:bg-gray-100 transition-colors font-medium"
                >
                  <AlertTriangle className="w-4 h-4" />
                  Emergency Services
                </button>
                <button
                  onClick={() => onNavigate('tobby')}
                  className="w-full flex items-center gap-2 justify-center px-4 py-3 border-2 border-white text-white rounded-lg hover:bg-white/10 transition-colors font-medium"
                >
                  <Activity className="w-4 h-4" />
                  Chat with AI Doctor
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
