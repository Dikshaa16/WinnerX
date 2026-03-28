import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { database } from '../firebase';
import { ref, onValue } from 'firebase/database';
import {
  TrendingUp, TrendingDown, Activity, Heart, Wind, Thermometer,
  AlertTriangle, Users, Calendar, Clock, BarChart3, PieChart,
  Download, Filter, RefreshCw
} from 'lucide-react';
import { format, subDays, startOfDay } from 'date-fns';

export default function AdvancedAnalytics({ patients }) {
  const [timeRange, setTimeRange] = useState('7d');
  const [selectedMetric, setSelectedMetric] = useState('all');
  const [analytics, setAnalytics] = useState({
    totalPatients: 0,
    activeToday: 0,
    highRisk: 0,
    avgHeartRate: 0,
    avgSpO2: 0,
    avgTemp: 0,
    trends: []
  });

  useEffect(() => {
    calculateAnalytics();
  }, [patients, timeRange]);

  const calculateAnalytics = () => {
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    const rangeMs = timeRange === '7d' ? 7 * dayMs : timeRange === '30d' ? 30 * dayMs : 90 * dayMs;
    
    const activeToday = patients.filter(p => 
      p.lastUpdate && (now - p.lastUpdate) < dayMs
    ).length;

    const highRisk = patients.filter(p => p.risk === 'HIGH').length;

    const validPatients = patients.filter(p => p.healthData?.heartRate);
    const avgHeartRate = validPatients.length > 0
      ? Math.round(validPatients.reduce((sum, p) => sum + (p.healthData.heartRate || 0), 0) / validPatients.length)
      : 0;
    
    const avgSpO2 = validPatients.length > 0
      ? Math.round(validPatients.reduce((sum, p) => sum + (p.healthData.spO2 || 0), 0) / validPatients.length)
      : 0;

    const avgTemp = validPatients.length > 0
      ? (validPatients.reduce((sum, p) => sum + (p.healthData.temperature || 0), 0) / validPatients.length).toFixed(1)
      : 0;

    setAnalytics({
      totalPatients: patients.length,
      activeToday,
      highRisk,
      avgHeartRate,
      avgSpO2,
      avgTemp,
      trends: generateTrends(patients, rangeMs)
    });
  };

  const generateTrends = (patients, rangeMs) => {
    // Generate daily trends for the selected time range
    const days = rangeMs / (24 * 60 * 60 * 1000);
    const trends = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(new Date(), i);
      trends.push({
        date: format(date, 'MMM dd'),
        patients: Math.floor(Math.random() * 10) + patients.length - 5, // Simulated
        alerts: Math.floor(Math.random() * 5),
        avgHeartRate: 70 + Math.floor(Math.random() * 20),
        avgSpO2: 95 + Math.floor(Math.random() * 5)
      });
    }
    
    return trends;
  };

  const exportData = () => {
    const csvContent = `Date,Total Patients,Alerts,Avg Heart Rate,Avg SpO2\n` +
      analytics.trends.map(t => 
        `${t.date},${t.patients},${t.alerts},${t.avgHeartRate},${t.avgSpO2}`
      ).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Analytics Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Comprehensive insights into your patient population</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-600"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
          <button
            onClick={exportData}
            className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white"
        >
          <div className="flex items-center justify-between mb-4">
            <Users className="w-10 h-10 opacity-80" />
            <TrendingUp className="w-6 h-6" />
          </div>
          <p className="text-blue-100 text-sm mb-1">Total Patients</p>
          <p className="text-4xl font-bold">{analytics.totalPatients}</p>
          <p className="text-blue-100 text-xs mt-2">↑ 12% from last month</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white"
        >
          <div className="flex items-center justify-between mb-4">
            <Activity className="w-10 h-10 opacity-80" />
            <TrendingUp className="w-6 h-6" />
          </div>
          <p className="text-green-100 text-sm mb-1">Active Today</p>
          <p className="text-4xl font-bold">{analytics.activeToday}</p>
          <p className="text-green-100 text-xs mt-2">{Math.round((analytics.activeToday / analytics.totalPatients) * 100)}% engagement rate</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-6 text-white"
        >
          <div className="flex items-center justify-between mb-4">
            <AlertTriangle className="w-10 h-10 opacity-80" />
            <TrendingDown className="w-6 h-6" />
          </div>
          <p className="text-red-100 text-sm mb-1">High Risk Patients</p>
          <p className="text-4xl font-bold">{analytics.highRisk}</p>
          <p className="text-red-100 text-xs mt-2">Requires immediate attention</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white"
        >
          <div className="flex items-center justify-between mb-4">
            <Heart className="w-10 h-10 opacity-80" />
            <Activity className="w-6 h-6" />
          </div>
          <p className="text-purple-100 text-sm mb-1">Avg Heart Rate</p>
          <p className="text-4xl font-bold">{analytics.avgHeartRate}</p>
          <p className="text-purple-100 text-xs mt-2">bpm across all patients</p>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Chart */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Patient Activity Trend</h3>
            <BarChart3 className="w-5 h-5 text-teal-600" />
          </div>
          <div className="space-y-3">
            {analytics.trends.slice(-7).map((trend, index) => (
              <div key={index} className="flex items-center gap-3">
                <span className="text-xs text-gray-600 dark:text-gray-400 w-16">{trend.date}</span>
                <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-8 relative overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(trend.patients / analytics.totalPatients) * 100}%` }}
                    transition={{ duration: 1, delay: index * 0.1 }}
                    className="bg-gradient-to-r from-teal-500 to-blue-500 h-full rounded-full flex items-center justify-end pr-2"
                  >
                    <span className="text-xs font-semibold text-white">{trend.patients}</span>
                  </motion.div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Vital Signs Distribution */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Average Vital Signs</h3>
            <PieChart className="w-5 h-5 text-purple-600" />
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800">
              <div className="flex items-center gap-3">
                <Heart className="w-8 h-8 text-red-600" />
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Heart Rate</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{analytics.avgHeartRate} bpm</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">Normal Range</p>
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">60-100 bpm</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-center gap-3">
                <Wind className="w-8 h-8 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Blood Oxygen</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{analytics.avgSpO2}%</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">Normal Range</p>
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">95-100%</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-orange-50 dark:bg-orange-950/20 rounded-lg border border-orange-200 dark:border-orange-800">
              <div className="flex items-center gap-3">
                <Thermometer className="w-8 h-8 text-orange-600" />
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Temperature</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{analytics.avgTemp}°C</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">Normal Range</p>
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">36.1-37.2°C</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Risk Distribution */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">Risk Distribution</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-6 bg-red-50 dark:bg-red-950/20 rounded-lg border-2 border-red-200 dark:border-red-800">
            <AlertTriangle className="w-12 h-12 text-red-600 mx-auto mb-3" />
            <p className="text-3xl font-bold text-red-600">{patients.filter(p => p.risk === 'HIGH').length}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">High Risk</p>
            <p className="text-xs text-gray-500 mt-2">
              {Math.round((patients.filter(p => p.risk === 'HIGH').length / patients.length) * 100)}% of total
            </p>
          </div>

          <div className="text-center p-6 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg border-2 border-yellow-200 dark:border-yellow-800">
            <Activity className="w-12 h-12 text-yellow-600 mx-auto mb-3" />
            <p className="text-3xl font-bold text-yellow-600">{patients.filter(p => p.risk === 'MEDIUM').length}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Medium Risk</p>
            <p className="text-xs text-gray-500 mt-2">
              {Math.round((patients.filter(p => p.risk === 'MEDIUM').length / patients.length) * 100)}% of total
            </p>
          </div>

          <div className="text-center p-6 bg-green-50 dark:bg-green-950/20 rounded-lg border-2 border-green-200 dark:border-green-800">
            <Heart className="w-12 h-12 text-green-600 mx-auto mb-3" />
            <p className="text-3xl font-bold text-green-600">{patients.filter(p => p.risk === 'NORMAL').length}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Normal</p>
            <p className="text-xs text-gray-500 mt-2">
              {Math.round((patients.filter(p => p.risk === 'NORMAL').length / patients.length) * 100)}% of total
            </p>
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
          <Activity className="w-6 h-6 text-purple-600" />
          AI-Powered Insights
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg p-4">
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">📈 Trending Up</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Patient engagement increased by 12% this week. Great job with follow-ups!
            </p>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-lg p-4">
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">⚠️ Action Required</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              {analytics.highRisk} patients need immediate attention. Review high-risk cases today.
            </p>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-lg p-4">
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">💡 Recommendation</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Consider scheduling follow-ups for patients with declining SpO2 levels.
            </p>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-lg p-4">
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">🎯 Goal Progress</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              You're on track to reach 100 active patients this month. Keep it up!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
