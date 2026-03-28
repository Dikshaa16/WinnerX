import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Heart, AlertTriangle, ArrowRight } from 'lucide-react';
import { ref, onValue } from 'firebase/database';
import { database } from '../firebase';

export default function ClinicalSummaryCard({ userId, onViewDetails }) {
  const [clinicalData, setClinicalData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    const clinicalRef = ref(database, `users/${userId}/clinical_analysis`);
    const unsubscribe = onValue(clinicalRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const latest = Object.values(data).sort((a, b) => b.timestamp - a.timestamp)[0];
        setClinicalData(latest);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userId]);

  if (loading) {
    return (
      <div className="bg-white dark:bg-card border border-border rounded-xl p-6 shadow-sm">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
          <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
      </div>
    );
  }

  if (!clinicalData) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border-2 border-blue-200 dark:border-blue-800">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-xl">
            <Shield className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Clinical Analysis</h3>
            <p className="text-xs text-gray-600 dark:text-gray-400">Industry-Grade Monitoring</p>
          </div>
          <span className="px-3 py-1.5 bg-red-500 text-white text-xs rounded-full font-bold">NEW</span>
        </div>
        
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 rounded-xl p-5 border border-blue-200 dark:border-blue-800 mb-4">
          <p className="text-sm text-gray-700 dark:text-gray-300 font-medium mb-3 text-center">
            📊 Take a measurement to unlock clinical insights
          </p>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>MEWS Score</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <span>HRV Analysis</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Trend Detection</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span>Risk Prediction</span>
            </div>
          </div>
        </div>

        <div className="text-center p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700">
          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
            🏥 Hospital-grade algorithms ready to analyze your vitals
          </p>
        </div>
      </div>
    );
  }

  const getMEWSStatus = (score) => {
    if (score >= 5) return { label: 'CRITICAL', icon: '🚨', color: 'text-red-100' };
    if (score >= 3) return { label: 'WARNING', icon: '⚠️', color: 'text-yellow-100' };
    return { label: 'NORMAL', icon: '✅', color: 'text-green-100' };
  };

  const getHRVStatus = (hrv) => {
    if (hrv < 20) return { label: 'HIGH RISK', icon: '⚠️', color: 'text-red-100' };
    if (hrv < 50) return { label: 'MODERATE', icon: '⚡', color: 'text-yellow-100' };
    return { label: 'EXCELLENT', icon: '✅', color: 'text-green-100' };
  };

  const mewsStatus = getMEWSStatus(clinicalData.mews);
  const hrvStatus = getHRVStatus(clinicalData.hrv);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border-2 border-blue-200 dark:border-blue-800 overflow-hidden"
    >
      {/* Header with Gradient */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/20 backdrop-blur-sm rounded-xl">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Clinical Analysis</h3>
              <p className="text-sm text-blue-100">Industry-Grade Monitoring</p>
            </div>
          </div>
          <span className="px-3 py-1.5 bg-red-500 text-white text-xs rounded-full font-bold shadow-lg animate-pulse">
            NEW
          </span>
        </div>

        {/* Main Scores */}
        <div className="grid grid-cols-2 gap-4">
          {/* MEWS Score */}
          <div className="bg-white/15 backdrop-blur-md border-2 border-white/40 rounded-xl p-4 hover:bg-white/20 transition-all">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-5 h-5 text-white" />
              <span className="text-xs font-bold uppercase tracking-wider text-white/90">MEWS Score</span>
            </div>
            <div className="text-5xl font-black mb-2 text-white">{clinicalData.mews}</div>
            <div className={`text-sm font-bold uppercase tracking-wide ${mewsStatus.color}`}>
              {mewsStatus.icon} {mewsStatus.label}
            </div>
          </div>

          {/* HRV */}
          <div className="bg-white/15 backdrop-blur-md border-2 border-white/40 rounded-xl p-4 hover:bg-white/20 transition-all">
            <div className="flex items-center gap-2 mb-3">
              <Heart className="w-5 h-5 text-white" />
              <span className="text-xs font-bold uppercase tracking-wider text-white/90">HRV</span>
            </div>
            <div className="text-5xl font-black mb-2 text-white">{clinicalData.hrv?.toFixed(1)}</div>
            <div className={`text-sm font-bold uppercase tracking-wide ${hrvStatus.color}`}>
              {hrvStatus.icon} {hrvStatus.label}
            </div>
          </div>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="text-center p-3 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/30 dark:to-blue-900/30 rounded-lg border border-blue-200 dark:border-blue-800">
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1 font-medium">Risk Level</p>
            <p className={`text-sm font-bold ${
              clinicalData.riskLevel === 'CRITICAL' ? 'text-red-600' :
              clinicalData.riskLevel === 'WARNING' ? 'text-yellow-600' :
              'text-green-600'
            }`}>{clinicalData.riskLevel}</p>
          </div>
          <div className="text-center p-3 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/30 dark:to-purple-900/30 rounded-lg border border-purple-200 dark:border-purple-800">
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1 font-medium">Baseline</p>
            <p className="text-sm font-bold text-purple-600">
              {clinicalData.baselineEstablished ? 'SET' : 'LEARNING'}
            </p>
          </div>
          <div className="text-center p-3 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/30 dark:to-green-900/30 rounded-lg border border-green-200 dark:border-green-800">
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1 font-medium">Status</p>
            <p className="text-sm font-bold text-green-600 flex items-center justify-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              ACTIVE
            </p>
          </div>
        </div>

        {/* Features List */}
        <div className="space-y-2 mb-6 p-4 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-950/20 rounded-lg border border-gray-200 dark:border-gray-700">
          <p className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">
            🏥 Hospital-Grade Algorithms
          </p>
          <div className="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300">
            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-1.5 flex-shrink-0"></div>
            <span>MEWS - Early Warning System (6-12hr prediction)</span>
          </div>
          <div className="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300">
            <div className="w-1.5 h-1.5 bg-red-600 rounded-full mt-1.5 flex-shrink-0"></div>
            <span>HRV - Cardiac Risk Prediction (48hr advance)</span>
          </div>
          <div className="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300">
            <div className="w-1.5 h-1.5 bg-green-600 rounded-full mt-1.5 flex-shrink-0"></div>
            <span>Trend Analysis & Pattern Detection</span>
          </div>
          <div className="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300">
            <div className="w-1.5 h-1.5 bg-purple-600 rounded-full mt-1.5 flex-shrink-0"></div>
            <span>Personalized Baseline Learning</span>
          </div>
        </div>

        {/* View Details Button */}
        <button
          onClick={() => onViewDetails && onViewDetails()}
          className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold hover:from-blue-700 hover:to-purple-700 transition-all flex items-center justify-center gap-2 group shadow-lg hover:shadow-xl"
        >
          View Full Clinical Analysis
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </motion.div>
  );
}
