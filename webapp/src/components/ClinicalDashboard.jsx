import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity, Heart, AlertTriangle, TrendingUp, Shield, Brain, Zap } from 'lucide-react';
import { ref, onValue } from 'firebase/database';
import { database } from '../firebase';

export default function ClinicalDashboard({ userId }) {
  const [clinicalData, setClinicalData] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [baseline, setBaseline] = useState(null);

  useEffect(() => {
    if (!userId) return;

    // Listen to clinical analysis
    const clinicalRef = ref(database, `users/${userId}/clinical_analysis`);
    const unsubClinical = onValue(clinicalRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const latest = Object.values(data).sort((a, b) => b.timestamp - a.timestamp)[0];
        setClinicalData(latest);
      }
    });

    // Listen to clinical alerts
    const alertsRef = ref(database, `users/${userId}/clinical_alerts`);
    const unsubAlerts = onValue(alertsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const alertsList = Object.values(data).sort((a, b) => b.timestamp - a.timestamp).slice(0, 5);
        setAlerts(alertsList);
      }
    });

    // Listen to baseline
    const baselineRef = ref(database, `users/${userId}/baseline`);
    const unsubBaseline = onValue(baselineRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setBaseline(data);
      }
    });

    return () => {
      unsubClinical();
      unsubAlerts();
      unsubBaseline();
    };
  }, [userId]);

  const getMEWSColor = (score) => {
    if (score >= 5) return 'text-red-600 bg-red-50 border-red-200';
    if (score >= 3) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-green-600 bg-green-50 border-green-200';
  };

  const getHRVColor = (hrv) => {
    if (hrv < 20) return 'text-red-600 bg-red-50 border-red-200';
    if (hrv < 50) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-green-600 bg-green-50 border-green-200';
  };

  const getRiskColor = (risk) => {
    if (risk === 'CRITICAL') return 'text-red-600 bg-red-50 border-red-200';
    if (risk === 'WARNING') return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-green-600 bg-green-50 border-green-200';
  };

  const getSeverityBadge = (severity) => {
    const colors = {
      1: 'bg-blue-100 text-blue-800',
      2: 'bg-yellow-100 text-yellow-800',
      3: 'bg-orange-100 text-orange-800',
      4: 'bg-red-100 text-red-800',
    };
    const labels = { 1: 'Info', 2: 'Warning', 3: 'Urgent', 4: 'Critical' };
    return { color: colors[severity] || colors[1], label: labels[severity] || 'Info' };
  };

  if (!clinicalData) {
    return (
      <div className="min-h-screen py-8 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <Activity className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            No Clinical Data Yet
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Take a measurement with your TOBBY device to see clinical analysis
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 bg-gray-50 dark:bg-background">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-2xl p-8 mb-8 shadow-xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white">Clinical Analysis</h1>
              <p className="text-blue-100 text-lg">Industry-Grade Health Monitoring</p>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm text-white">
              Hospital-Grade MEWS
            </span>
            <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm text-white">
              Cardiac HRV Analysis
            </span>
            <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm text-white">
              Predictive Alerts
            </span>
          </div>
        </div>

        {/* Main Clinical Scores */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* MEWS Score Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`bg-white dark:bg-card border-2 rounded-xl p-6 shadow-lg ${getMEWSColor(clinicalData.mews)}`}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">MEWS Score</h3>
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="text-center">
              <div className="text-6xl font-bold mb-2">{clinicalData.mews}</div>
              <div className="text-sm font-semibold uppercase tracking-wide">
                {clinicalData.mews >= 5 ? 'CRITICAL' : clinicalData.mews >= 3 ? 'WARNING' : 'NORMAL'}
              </div>
              <p className="text-xs mt-3 opacity-75">
                {clinicalData.mews >= 5 ? 'Immediate medical attention needed' :
                 clinicalData.mews >= 3 ? 'Increased monitoring recommended' :
                 'Patient stable - All vitals normal'}
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-current/20">
              <p className="text-xs font-medium">Modified Early Warning Score</p>
              <p className="text-xs opacity-75 mt-1">Hospital-grade deterioration predictor</p>
            </div>
          </motion.div>

          {/* HRV Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className={`bg-white dark:bg-card border-2 rounded-xl p-6 shadow-lg ${getHRVColor(clinicalData.hrv)}`}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">HRV Analysis</h3>
              <Heart className="w-6 h-6" />
            </div>
            <div className="text-center">
              <div className="text-6xl font-bold mb-2">{clinicalData.hrv?.toFixed(1)}</div>
              <div className="text-sm font-semibold uppercase tracking-wide">
                {clinicalData.hrv < 20 ? 'HIGH RISK' : clinicalData.hrv < 50 ? 'MODERATE' : 'EXCELLENT'}
              </div>
              <p className="text-xs mt-3 opacity-75">
                {clinicalData.hrv < 20 ? 'Cardiac stress detected' :
                 clinicalData.hrv < 50 ? 'Fair cardiac health' :
                 'Excellent cardiac health'}
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-current/20">
              <p className="text-xs font-medium">Heart Rate Variability (ms)</p>
              <p className="text-xs opacity-75 mt-1">Cardiac risk predictor</p>
            </div>
          </motion.div>

          {/* Risk Level Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`bg-white dark:bg-card border-2 rounded-xl p-6 shadow-lg ${getRiskColor(clinicalData.riskLevel)}`}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Risk Level</h3>
              <Shield className="w-6 h-6" />
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold mb-2">{clinicalData.riskLevel}</div>
              <p className="text-xs mt-3 opacity-75">
                Based on comprehensive clinical analysis
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-current/20">
              <p className="text-xs font-medium">Overall Health Status</p>
              <p className="text-xs opacity-75 mt-1">Multi-factor assessment</p>
            </div>
          </motion.div>
        </div>

        {/* Current Vitals with Baseline Comparison */}
        <div className="bg-white dark:bg-card border border-border rounded-xl p-6 mb-8 shadow-sm">
          <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
            <Activity className="w-6 h-6 text-blue-600" />
            Current Vitals
            {baseline?.baselineEstablished && (
              <span className="text-sm text-gray-600 dark:text-gray-400">vs Your Baseline</span>
            )}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Heart Rate */}
            <div className="p-4 bg-red-50 dark:bg-red-950/20 border-2 border-red-200 dark:border-red-800 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Heart Rate</span>
                <Heart className="w-5 h-5 text-red-600" />
              </div>
              <div className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                {clinicalData.heartRate} <span className="text-lg">BPM</span>
              </div>
              {baseline?.baselineEstablished && (
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Your normal: {baseline.normalHR?.toFixed(0)} BPM
                  {clinicalData.hrDeviation && (
                    <span className={`ml-2 font-semibold ${Math.abs(clinicalData.hrDeviation) > 20 ? 'text-red-600' : 'text-green-600'}`}>
                      ({clinicalData.hrDeviation > 0 ? '+' : ''}{clinicalData.hrDeviation?.toFixed(0)})
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Temperature */}
            <div className="p-4 bg-orange-50 dark:bg-orange-950/20 border-2 border-orange-200 dark:border-orange-800 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Temperature</span>
                <Zap className="w-5 h-5 text-orange-600" />
              </div>
              <div className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                {clinicalData.temperature?.toFixed(1)} <span className="text-lg">°C</span>
              </div>
              {baseline?.baselineEstablished && (
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Your normal: {baseline.normalTemp?.toFixed(1)}°C
                </div>
              )}
            </div>

            {/* SpO2 */}
            <div className="p-4 bg-teal-50 dark:bg-teal-950/20 border-2 border-teal-200 dark:border-teal-800 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Blood Oxygen</span>
                <Activity className="w-5 h-5 text-teal-600" />
              </div>
              <div className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                {clinicalData.spO2} <span className="text-lg">%</span>
              </div>
              {baseline?.baselineEstablished && (
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Your normal: {baseline.normalSpO2?.toFixed(0)}%
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Clinical Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* MEWS Breakdown */}
          <div className="bg-white dark:bg-card border border-border rounded-xl p-6 shadow-sm">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-blue-600" />
              MEWS Score Breakdown
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <span className="text-sm font-medium">Heart Rate Component</span>
                <span className="text-sm font-bold">
                  {clinicalData.heartRate < 40 ? '+2' :
                   clinicalData.heartRate < 50 ? '+1' :
                   clinicalData.heartRate > 129 ? '+3' :
                   clinicalData.heartRate > 110 ? '+2' :
                   clinicalData.heartRate > 100 ? '+1' : '0'}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <span className="text-sm font-medium">Temperature Component</span>
                <span className="text-sm font-bold">
                  {clinicalData.temperature < 35 ? '+2' :
                   clinicalData.temperature < 36 ? '+1' :
                   clinicalData.temperature > 38.5 ? '+2' :
                   clinicalData.temperature > 38 ? '+1' : '0'}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <span className="text-sm font-medium">SpO₂ Component</span>
                <span className="text-sm font-bold">
                  {clinicalData.spO2 < 92 ? '+3' :
                   clinicalData.spO2 < 94 ? '+2' :
                   clinicalData.spO2 < 96 ? '+1' : '0'}
                </span>
              </div>
              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                  📊 Clinical Significance:
                </p>
                <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                  {clinicalData.mews >= 5 ? 'Score ≥5 indicates high risk of deterioration. Immediate medical review required.' :
                   clinicalData.mews >= 3 ? 'Score 3-4 suggests increased risk. Enhanced monitoring recommended.' :
                   'Score 0-2 indicates stable condition. Continue routine monitoring.'}
                </p>
              </div>
            </div>
          </div>

          {/* HRV Insights */}
          <div className="bg-white dark:bg-card border border-border rounded-xl p-6 shadow-sm">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Heart className="w-5 h-5 text-red-600" />
              Cardiac Health (HRV)
            </h3>
            <div className="space-y-4">
              <div className="text-center p-4 bg-gradient-to-br from-red-50 to-pink-50 dark:from-red-950/20 dark:to-pink-950/20 rounded-lg">
                <div className="text-5xl font-bold text-red-600 mb-1">
                  {clinicalData.hrv?.toFixed(1)} <span className="text-2xl">ms</span>
                </div>
                <div className={`text-sm font-semibold uppercase tracking-wide ${
                  clinicalData.hrv < 20 ? 'text-red-600' :
                  clinicalData.hrv < 50 ? 'text-yellow-600' : 'text-green-600'
                }`}>
                  {clinicalData.hrv < 20 ? 'HIGH RISK' :
                   clinicalData.hrv < 50 ? 'MODERATE' : 'EXCELLENT'}
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Cardiac Stress</span>
                  <span className={`font-semibold ${clinicalData.hrv < 30 ? 'text-red-600' : 'text-green-600'}`}>
                    {clinicalData.hrv < 30 ? 'Elevated' : 'Normal'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Autonomic Function</span>
                  <span className={`font-semibold ${clinicalData.hrv < 40 ? 'text-yellow-600' : 'text-green-600'}`}>
                    {clinicalData.hrv < 40 ? 'Impaired' : 'Good'}
                  </span>
                </div>
              </div>
              <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-sm font-medium text-red-900 dark:text-red-100">
                  💓 Clinical Significance:
                </p>
                <p className="text-xs text-red-700 dark:text-red-300 mt-1">
                  HRV can predict cardiac events 48 hours before symptoms. Low HRV indicates increased cardiac risk or high stress.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Baseline Learning Progress */}
        {baseline && (
          <div className="bg-white dark:bg-card border border-border rounded-xl p-6 mb-8 shadow-sm">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-600" />
              Personalized Baseline
            </h3>
            {baseline.baselineEstablished ? (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-semibold text-green-600">Baseline Established</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-gradient-to-br from-red-50 to-pink-50 dark:from-red-950/20 dark:to-pink-950/20 rounded-lg border border-red-200 dark:border-red-800">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Your Normal HR</p>
                    <p className="text-2xl font-bold text-red-600">{baseline.normalHR?.toFixed(0)} BPM</p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-orange-50 to-yellow-50 dark:from-orange-950/20 dark:to-yellow-950/20 rounded-lg border border-orange-200 dark:border-orange-800">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Your Normal Temp</p>
                    <p className="text-2xl font-bold text-orange-600">{baseline.normalTemp?.toFixed(1)}°C</p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-teal-950/20 dark:to-cyan-950/20 rounded-lg border border-teal-200 dark:border-teal-800">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Your Normal SpO₂</p>
                    <p className="text-2xl font-bold text-teal-600">{baseline.normalSpO2?.toFixed(0)}%</p>
                  </div>
                </div>
                <div className="mt-4 p-4 bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 rounded-lg">
                  <p className="text-sm font-medium text-purple-900 dark:text-purple-100">
                    🎯 Personalized Medicine
                  </p>
                  <p className="text-xs text-purple-700 dark:text-purple-300 mt-1">
                    TOBBY has learned YOUR unique baseline. Alerts are based on deviations from YOUR normal, not textbook values.
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="inline-flex items-center gap-3 px-6 py-3 bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 rounded-lg">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-purple-600 border-t-transparent"></div>
                  <span className="text-sm font-medium text-purple-900 dark:text-purple-100">
                    Learning your baseline... (Need 20 measurements)
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Clinical Alerts */}
        {alerts.length > 0 && (
          <div className="bg-white dark:bg-card border border-border rounded-xl p-6 shadow-sm">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              Recent Clinical Alerts
            </h3>
            <div className="space-y-3">
              {alerts.map((alert, index) => {
                const badge = getSeverityBadge(alert.severity);
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`p-4 border-l-4 rounded-lg ${
                      alert.severity >= 4 ? 'bg-red-50 dark:bg-red-950/20 border-red-500' :
                      alert.severity >= 3 ? 'bg-orange-50 dark:bg-orange-950/20 border-orange-500' :
                      alert.severity >= 2 ? 'bg-yellow-50 dark:bg-yellow-950/20 border-yellow-500' :
                      'bg-blue-50 dark:bg-blue-950/20 border-blue-500'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${badge.color}`}>
                          {badge.label}
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(alert.timestamp).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                      {alert.type.replace(/_/g, ' ')}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {alert.message}
                    </p>
                    <div className="mt-2 flex gap-4 text-xs text-gray-500">
                      <span>HR: {alert.heartRate} BPM</span>
                      <span>SpO₂: {alert.spO2}%</span>
                      <span>Temp: {alert.temperature?.toFixed(1)}°C</span>
                      {alert.mews && <span>MEWS: {alert.mews}</span>}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Clinical Features Info */}
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 border-2 border-blue-200 dark:border-blue-800 rounded-xl p-6 shadow-sm">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              Industry-Grade Features
            </h3>
            <div className="space-y-4">
              <div className="p-4 bg-white dark:bg-card rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  <h4 className="font-semibold text-sm">Modified Early Warning Score (MEWS)</h4>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Hospital-grade scoring system that predicts patient deterioration 6-12 hours early. Proven to reduce ICU admissions by 30%.
                </p>
              </div>
              <div className="p-4 bg-white dark:bg-card rounded-lg border border-red-200 dark:border-red-800">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 bg-red-600 rounded-full"></div>
                  <h4 className="font-semibold text-sm">Heart Rate Variability (HRV)</h4>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  #1 cardiac risk predictor. Can detect heart attack risk 48 hours before symptoms appear.
                </p>
              </div>
              <div className="p-4 bg-white dark:bg-card rounded-lg border border-green-200 dark:border-green-800">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                  <h4 className="font-semibold text-sm">Trend Analysis & Anomaly Detection</h4>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  FDA requirement for medical devices. Detects patterns over time, not just point-in-time values.
                </p>
              </div>
              <div className="p-4 bg-white dark:bg-card rounded-lg border border-purple-200 dark:border-purple-800">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                  <h4 className="font-semibold text-sm">Vital Signs Correlation</h4>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Clinical Decision Support AI that detects disease patterns like respiratory infections, cardiac stress, and sepsis risk.
                </p>
              </div>
              <div className="p-4 bg-white dark:bg-card rounded-lg border border-orange-200 dark:border-orange-800">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 bg-orange-600 rounded-full"></div>
                  <h4 className="font-semibold text-sm">Personalized Baseline Learning</h4>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Learns YOUR normal values and alerts on deviations from YOUR baseline, not textbook ranges.
                </p>
              </div>
            </div>
          </div>

        {/* What Makes TOBBY Different */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl p-8 shadow-xl">
          <h3 className="text-2xl font-bold text-white mb-4">
            🏥 What Makes TOBBY Different from Smartwatches
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20">
              <h4 className="font-semibold text-white mb-2">❌ Smartwatches</h4>
              <ul className="text-sm text-emerald-100 space-y-1">
                <li>• Track vitals</li>
                <li>• Log data to Apple Health</li>
                <li>• Show trends</li>
                <li>• Fitness-focused</li>
              </ul>
            </div>
            <div className="p-4 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20">
              <h4 className="font-semibold text-white mb-2">✅ TOBBY</h4>
              <ul className="text-sm text-emerald-100 space-y-1">
                <li>• Predicts emergencies before symptoms</li>
                <li>• Clinical Decision Support AI</li>
                <li>• Real-time doctor alerts</li>
                <li>• Hospital-grade analysis</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
