import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Heart, Activity, Thermometer, Wind, Droplet, TrendingUp, Filter, Download, Share2, Shield } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { format } from 'date-fns';
import ClinicalDashboard from './ClinicalDashboard';

export default function HealthData({ healthData, history, onCommand, userId }) {
  const [timeRange, setTimeRange] = useState('weekly');
  const [activeTab, setActiveTab] = useState('vitals');

  // Process data for different time ranges
  const processedData = useMemo(() => {
    if (history.length === 0) return { daily: [], weekly: [], monthly: [] };

    const createDataPoints = (count, labelFn) => {
      return history.slice(0, count).reverse().map((item, i) => ({
        time: labelFn(item, i),
        heartRate: item.heartRate || 0,
        spO2: item.spO2 || 0,
        temperature: item.temperature || 0,
        systolic: 120 + Math.random() * 10,
        diastolic: 80 + Math.random() * 8,
        steps: 5000 + Math.random() * 5000,
      }));
    };

    return {
      daily: createDataPoints(24, (item) => format(new Date(item.timestamp), 'HH:mm')),
      weekly: createDataPoints(7, (item, i) => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i % 7]),
      monthly: createDataPoints(30, (item, i) => `Day ${i + 1}`),
    };
  }, [history]);

  const currentVitals = {
    heartRate: { value: healthData.heartRate || 72, status: 'normal', unit: 'bpm', icon: Heart, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950/20', border: 'border-red-200 dark:border-red-800' },
    bloodPressure: { value: '120/80', status: 'normal', unit: 'mmHg', icon: Droplet, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/20', border: 'border-blue-200 dark:border-blue-800' },
    oxygen: { value: healthData.spO2 || 98, status: 'normal', unit: '%', icon: Wind, color: 'text-teal-600', bg: 'bg-teal-50 dark:bg-teal-950/20', border: 'border-teal-200 dark:border-teal-800' },
    temperature: { value: healthData.temperature || 36.6, status: 'normal', unit: '°C', icon: Thermometer, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-950/20', border: 'border-orange-200 dark:border-orange-800' },
    weight: { value: 165, status: 'normal', unit: 'lbs', icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-950/20', border: 'border-purple-200 dark:border-purple-800' },
    bmi: { value: 22.5, status: 'normal', unit: '', icon: Activity, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-950/20', border: 'border-green-200 dark:border-green-800' },
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'normal':
        return 'border-green-200 dark:border-green-800';
      case 'warning':
        return 'border-yellow-200 dark:border-yellow-800';
      case 'critical':
        return 'border-red-200 dark:border-red-800';
      default:
        return 'border-gray-200 dark:border-gray-800';
    }
  };

  const chartData = processedData[timeRange] || [];

  // Show Clinical Dashboard if that tab is active
  if (activeTab === 'clinical') {
    return <ClinicalDashboard userId={userId} />;
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('vitals')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'vitals'
                ? 'bg-teal-600 text-white shadow-lg'
                : 'bg-white dark:bg-card text-gray-700 dark:text-gray-300 border border-border hover:bg-gray-50'
            }`}
          >
            <Activity className="w-5 h-5 inline mr-2" />
            Vitals & Trends
          </button>
          <button
            onClick={() => setActiveTab('clinical')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'clinical'
                ? 'bg-teal-600 text-white shadow-lg'
                : 'bg-white dark:bg-card text-gray-700 dark:text-gray-300 border border-border hover:bg-gray-50'
            }`}
          >
            <Shield className="w-5 h-5 inline mr-2" />
            Clinical Analysis
            <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">NEW</span>
          </button>
        </div>

        {/* Enhanced Header with Medical Illustration */}
        <div className="relative overflow-hidden bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600 rounded-2xl p-8 mb-8 shadow-xl">
          <div className="relative z-10">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-3">
                  <Activity className="w-5 h-5 text-white" />
                  <span className="text-sm text-white font-semibold">Real-Time Monitoring</span>
                </div>
                <h1 className="text-4xl font-bold text-white mb-2">Health Monitoring</h1>
                <p className="text-emerald-100 text-lg">Track your health metrics and trends over time</p>
              </div>
              <div className="flex gap-3">
                <button className="inline-flex items-center gap-2 px-4 py-2 bg-white text-emerald-600 rounded-xl hover:bg-emerald-50 transition-all shadow-lg hover:shadow-xl font-semibold">
                  <Share2 className="w-4 h-4" />
                  Share Report
                </button>
                <button className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm text-white border-2 border-white/30 rounded-xl hover:bg-white/30 transition-all font-semibold">
                  <Download className="w-4 h-4" />
                  Export Data
                </button>
              </div>
            </div>
          </div>
          {/* Decorative medical illustration */}
          <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10">
            <svg viewBox="0 0 200 200" className="h-full w-full">
              <path d="M100 40 L100 100 M100 100 L140 80 M100 100 L60 80" stroke="white" strokeWidth="6" strokeLinecap="round"/>
              <circle cx="100" cy="100" r="15" fill="white"/>
              <circle cx="140" cy="80" r="10" fill="white"/>
              <circle cx="60" cy="80" r="10" fill="white"/>
            </svg>
          </div>
        </div>

        {/* Enhanced Current Vitals Grid - 6 Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {Object.entries(currentVitals).map(([key, vital], index) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <div className={`relative overflow-hidden bg-gradient-to-br ${vital.bg} border-2 ${vital.border} ${getStatusColor(vital.status)} rounded-xl p-4 hover:shadow-xl transition-all duration-300 group cursor-pointer`}>
                {/* Animated background effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`p-2.5 rounded-xl bg-white/80 dark:bg-slate-800/80 shadow-sm group-hover:scale-110 transition-transform`}>
                      <vital.icon className={`w-6 h-6 ${vital.color}`} />
                    </div>
                    <div className={`w-2 h-2 rounded-full ${vital.status === 'normal' ? 'bg-green-500' : vital.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'} animate-pulse`}></div>
                  </div>
                  <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 uppercase tracking-wide">
                    {key === 'heartRate' ? 'Heart Rate' : 
                     key === 'bloodPressure' ? 'Blood Pressure' :
                     key === 'oxygen' ? 'Blood Oxygen' :
                     key === 'temperature' ? 'Temperature' :
                     key === 'weight' ? 'Weight' : 'BMI'}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{vital.value}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{vital.unit || 'Body Mass Index'}</p>
                  <div className="mt-2 h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className={`h-full ${vital.color.replace('text-', 'bg-')} rounded-full`} style={{width: '75%'}}></div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Time Range Selector */}
        <div className="flex justify-end mb-6">
          <div className="inline-flex bg-white dark:bg-card border border-gray-200 dark:border-border rounded-lg p-1">
            <button
              onClick={() => setTimeRange('daily')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                timeRange === 'daily' 
                  ? 'bg-teal-600 text-white hover:bg-teal-700' 
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              Daily
            </button>
            <button
              onClick={() => setTimeRange('weekly')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                timeRange === 'weekly' 
                  ? 'bg-teal-600 text-white hover:bg-teal-700' 
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              Weekly
            </button>
            <button
              onClick={() => setTimeRange('monthly')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                timeRange === 'monthly' 
                  ? 'bg-teal-600 text-white hover:bg-teal-700' 
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              Monthly
            </button>
          </div>
        </div>

        {/* Charts Grid - 4 Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Heart Rate Chart */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-600" />
                Heart Rate Trends
              </h2>
              <button className="p-2 hover:bg-accent rounded-lg transition-colors">
                <Filter className="w-4 h-4" />
              </button>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="heartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="time" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} domain={[50, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="heartRate"
                  stroke="#ef4444"
                  strokeWidth={2}
                  fill="url(#heartGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Blood Pressure Chart */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <Droplet className="w-5 h-5 text-blue-600" />
                Blood Pressure
              </h2>
              <button className="p-2 hover:bg-accent rounded-lg transition-colors">
                <Filter className="w-4 h-4" />
              </button>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="time" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} domain={[60, 150]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="systolic"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ fill: '#3b82f6', r: 4 }}
                  name="Systolic"
                />
                <Line
                  type="monotone"
                  dataKey="diastolic"
                  stroke="#14b8a6"
                  strokeWidth={2}
                  dot={{ fill: '#14b8a6', r: 4 }}
                  name="Diastolic"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Blood Oxygen Chart */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <Wind className="w-5 h-5 text-teal-600" />
                Blood Oxygen (SpO₂)
              </h2>
              <button className="p-2 hover:bg-accent rounded-lg transition-colors">
                <Filter className="w-4 h-4" />
              </button>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="oxygenGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="time" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} domain={[90, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="spO2"
                  stroke="#14b8a6"
                  strokeWidth={2}
                  fill="url(#oxygenGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Activity Chart */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <Activity className="w-5 h-5 text-purple-600" />
                Weekly Activity
              </h2>
              <button className="p-2 hover:bg-accent rounded-lg transition-colors">
                <Filter className="w-4 h-4" />
              </button>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="time" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Bar dataKey="steps" fill="#8b5cf6" name="Steps" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Remote Control Section */}
        <div className="bg-gradient-to-r from-teal-50 to-blue-50 dark:from-teal-950/20 dark:to-blue-950/20 border-2 border-teal-200 dark:border-teal-800 rounded-xl p-6 mb-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="p-4 bg-teal-600 rounded-full">
                <Activity className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-1">
                  Remote Health Measurements
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Trigger measurements from your connected device
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => onCommand('measure_pulse')}
                className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
              >
                <Heart className="w-4 h-4" />
                Pulse
              </button>
              <button
                onClick={() => onCommand('measure_temp')}
                className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
              >
                <Thermometer className="w-4 h-4" />
                Temp
              </button>
              <button
                onClick={() => onCommand('auto_checkup')}
                className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
              >
                <Activity className="w-4 h-4" />
                Full Checkup
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
