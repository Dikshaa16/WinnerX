import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { database } from '../firebase';
import { ref, onValue, set } from 'firebase/database';
import {
  X, Heart, Wind, Thermometer, Activity, TrendingUp, TrendingDown,
  Phone, MessageSquare, FileText, Download, Clock, AlertCircle, Pill, Calendar, User
} from 'lucide-react';
import { format } from 'date-fns';
import AdvancedMessagingSystem from './AdvancedMessagingSystem';
import PrescriptionManager from './PrescriptionManager';
import AppointmentScheduler from './AppointmentScheduler';
import FixPatientData from './FixPatientData';

export default function PatientDetailView({ patient, onClose }) {
  const [healthHistory, setHealthHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdvancedMessaging, setShowAdvancedMessaging] = useState(false);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [showPrescription, setShowPrescription] = useState(false);
  const [showAppointment, setShowAppointment] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [note, setNote] = useState('');
  const [notes, setNotes] = useState([]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!patient?.id) return;

    const deviceRef = ref(database, `devices/${patient.id}`);
    const unsubscribe = onValue(deviceRef, (snapshot) => {
      const data = snapshot.val();
      if (data?.health_data?.history) {
        const historyArray = Object.values(data.health_data.history)
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, 20);
        setHealthHistory(historyArray);
      }
      setLoading(false);
    });

    // Load notes
    const notesRef = ref(database, `doctor_notes/${patient.id}`);
    const unsubscribeNotes = onValue(notesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const notesArray = Object.values(data).sort((a, b) => b.timestamp - a.timestamp);
        setNotes(notesArray);
      }
    });

    return () => {
      unsubscribe();
      unsubscribeNotes();
    };
  }, [patient?.id]);

  const handleCall = () => {
    alert(`📞 Calling ${patient.name}...\n\nIn production, this would:\n- Initiate a call via your phone system\n- Use Vapi AI for voice calls\n- Log the call in patient records`);
  };

  const handleAddNote = async () => {
    if (!note.trim()) return;
    
    setSending(true);
    try {
      const noteRef = ref(database, `doctor_notes/${patient.id}/${Date.now()}`);
      await set(noteRef, {
        note: note,
        timestamp: Date.now(),
        patientName: patient.name
      });
      
      alert(`✅ Note added successfully!\n\n"${note}"`);
      setNote('');
      setShowNotesModal(false);
    } catch (error) {
      alert('❌ Failed to add note. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleExportReport = () => {
    // Generate PDF report
    const reportData = {
      patientName: patient.name,
      deviceId: patient.id,
      email: patient.email,
      healthScore: healthScore,
      currentVitals: {
        heartRate: patient.healthData?.heartRate || '--',
        spO2: patient.healthData?.spO2 || '--',
        temperature: patient.healthData?.temperature || '--'
      },
      riskLevel: patient.risk,
      status: patient.status,
      lastUpdate: format(new Date(patient.lastUpdate), 'MMM dd, yyyy HH:mm'),
      recentActivity: healthHistory.slice(0, 10)
    };

    // Create downloadable report
    const reportText = `
PATIENT HEALTH REPORT
Generated: ${format(new Date(), 'MMM dd, yyyy HH:mm')}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PATIENT INFORMATION
Name: ${reportData.patientName}
Device ID: ${reportData.deviceId}
Email: ${reportData.email}
Risk Level: ${reportData.riskLevel}
Status: ${reportData.status}
Last Update: ${reportData.lastUpdate}

HEALTH SCORE: ${reportData.healthScore}/100
Status: ${healthScore >= 80 ? 'Excellent' : healthScore >= 60 ? 'Good' : healthScore >= 40 ? 'Fair' : 'Critical'}

CURRENT VITALS
Heart Rate: ${reportData.currentVitals.heartRate} bpm
Blood Oxygen: ${reportData.currentVitals.spO2}%
Temperature: ${reportData.currentVitals.temperature}°C

RECENT ACTIVITY (Last 10 readings)
${reportData.recentActivity.map((r, i) => 
  `${i + 1}. ${format(new Date(r.timestamp), 'MMM dd HH:mm')} - HR: ${r.heartRate} | SpO2: ${r.spO2}% | Temp: ${r.temperature?.toFixed(1) || '--'}°C`
).join('\n')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
MediX Health - Remote Patient Monitoring System
Powered by TOBBY Device
    `.trim();

    // Download as text file
    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${patient.name.replace(/\s+/g, '_')}_Health_Report_${format(new Date(), 'yyyy-MM-dd')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    alert(`✅ Report exported successfully!\n\nFile: ${a.download}\n\nIn production, this would generate a professional PDF with charts and graphs.`);
  };

  const getVitalStatus = (value, type) => {
    if (type === 'heartRate') {
      if (value < 60) return { status: 'low', color: 'text-amber-700 dark:text-amber-400' };
      if (value > 100) return { status: 'high', color: 'text-red-700 dark:text-red-400' };
      return { status: 'normal', color: 'text-emerald-700 dark:text-emerald-400' };
    }
    if (type === 'spO2') {
      if (value < 90) return { status: 'critical', color: 'text-red-700 dark:text-red-400' };
      if (value < 95) return { status: 'low', color: 'text-amber-700 dark:text-amber-400' };
      return { status: 'normal', color: 'text-emerald-700 dark:text-emerald-400' };
    }
    if (type === 'temperature') {
      if (value < 36.1 || value > 37.2) return { status: 'abnormal', color: 'text-amber-700 dark:text-amber-400' };
      return { status: 'normal', color: 'text-emerald-700 dark:text-emerald-400' };
    }
    return { status: 'unknown', color: 'text-slate-600 dark:text-slate-400' };
  };

  const calculateHealthScore = () => {
    if (!patient?.healthData) return 0;
    let score = 100;
    
    const { heartRate = 0, spO2 = 0, temperature = 0 } = patient.healthData;
    
    if (heartRate < 60 || heartRate > 100) score -= 20;
    if (spO2 < 95) score -= 30;
    if (temperature < 36.1 || temperature > 37.2) score -= 15;
    
    return Math.max(0, score);
  };

  const healthScore = calculateHealthScore();

  if (!patient) return null;

  return (
    <div className="fixed inset-0 bg-white dark:bg-slate-900 z-50 flex flex-col">
      {/* Top Bar with Back Button */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-6 py-4 flex items-center gap-4 flex-shrink-0">
        <button
          onClick={onClose}
          className="flex items-center gap-2 px-4 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span className="font-medium">Back to Patients</span>
        </button>
        <div className="h-6 w-px bg-slate-300 dark:bg-slate-600" />
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-200 to-indigo-200 dark:from-slate-700 dark:to-slate-600 rounded-full flex items-center justify-center border-2 border-blue-300 dark:border-slate-600">
            <User className="w-5 h-5 text-blue-800 dark:text-slate-300" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100 capitalize">{patient.name}</h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">{patient.email}</p>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${patient.status === 'online' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
            <span className="text-sm text-slate-700 dark:text-slate-400">{patient.status === 'online' ? 'Online' : 'Offline'}</span>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            patient.risk === 'HIGH' ? 'bg-red-100 dark:bg-red-950/30 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-900' :
            patient.risk === 'MEDIUM' ? 'bg-amber-100 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900' :
            'bg-emerald-100 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900'
          }`}>
            {patient.risk} RISK
          </span>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-6 flex-shrink-0">
        <div className="flex gap-1">
          {[
            { id: 'overview', label: 'Overview', icon: Activity },
            { id: 'vitals', label: 'Vital Signs', icon: Heart },
            { id: 'history', label: 'History', icon: Clock },
            { id: 'notes', label: 'Clinical Notes', icon: FileText },
            { id: 'actions', label: 'Quick Actions', icon: AlertCircle }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-all text-sm ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-700 dark:text-blue-400 font-medium'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:border-slate-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-900 p-6">
          {/* Tab Content */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
              {/* Health Score */}
              <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">Health Score</h3>
                <div className="flex items-center gap-6">
                  <div className="relative w-28 h-28">
                    <svg className="transform -rotate-90 w-28 h-28">
                      <circle
                        cx="56"
                        cy="56"
                        r="50"
                        stroke="currentColor"
                        strokeWidth="6"
                        fill="none"
                        className="text-slate-200 dark:text-slate-700"
                      />
                      <circle
                        cx="56"
                        cy="56"
                        r="50"
                        stroke="currentColor"
                        strokeWidth="6"
                        fill="none"
                        strokeDasharray={`${2 * Math.PI * 50}`}
                        strokeDashoffset={`${2 * Math.PI * 50 * (1 - healthScore / 100)}`}
                        className={`${
                          healthScore >= 80 ? 'text-emerald-600' :
                          healthScore >= 60 ? 'text-amber-600' :
                          'text-red-600'
                        } transition-all duration-1000`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl font-semibold text-slate-900 dark:text-slate-100">{healthScore}</span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wide">Overall Health Status</p>
                    <p className={`text-xl font-semibold ${
                      healthScore >= 80 ? 'text-emerald-700 dark:text-emerald-400' :
                      healthScore >= 60 ? 'text-amber-700 dark:text-amber-400' :
                      'text-red-700 dark:text-red-400'
                    }`}>
                      {healthScore >= 80 ? 'Excellent' :
                       healthScore >= 60 ? 'Good' :
                       healthScore >= 40 ? 'Fair' : 'Critical'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Based on current vital signs and trends
                    </p>
                  </div>
                </div>
              </div>

              {/* Current Vitals */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border-2 border-red-200 dark:border-red-800">
                  <div className="flex items-center justify-between mb-2">
                    <Heart className="w-8 h-8 text-red-600" />
                    {patient.healthData?.heartRate > 0 && getVitalStatus(patient.healthData?.heartRate || 0, 'heartRate').status !== 'normal' && (
                      <AlertCircle className={`w-5 h-5 ${getVitalStatus(patient.healthData?.heartRate || 0, 'heartRate').color}`} />
                    )}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Heart Rate</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                    {patient.healthData?.heartRate || '--'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">bpm</p>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border-2 border-blue-200 dark:border-blue-800">
                  <div className="flex items-center justify-between mb-2">
                    <Wind className="w-8 h-8 text-blue-600" />
                    {patient.healthData?.spO2 > 0 && getVitalStatus(patient.healthData?.spO2 || 0, 'spO2').status !== 'normal' && (
                      <AlertCircle className={`w-5 h-5 ${getVitalStatus(patient.healthData?.spO2 || 0, 'spO2').color}`} />
                    )}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Blood Oxygen</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                    {patient.healthData?.spO2 || '--'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">%</p>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border-2 border-orange-200 dark:border-orange-800">
                  <div className="flex items-center justify-between mb-2">
                    <Thermometer className="w-8 h-8 text-orange-600" />
                    {patient.healthData?.temperature > 0 && getVitalStatus(patient.healthData?.temperature || 0, 'temperature').status !== 'normal' && (
                      <AlertCircle className={`w-5 h-5 ${getVitalStatus(patient.healthData?.temperature || 0, 'temperature').color}`} />
                    )}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Temperature</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                    {patient.healthData?.temperature ? (patient.healthData.temperature).toFixed(1) : '--'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">°C</p>
                </div>
              </div>

              {/* No Data Warning */}
              {(!patient.healthData?.heartRate && !patient.healthData?.spO2 && !patient.healthData?.temperature) && (
                <div className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-yellow-900 dark:text-yellow-100">No Health Data Available</p>
                      <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                        This patient hasn't connected their device yet or no data has been received. 
                        Ask the patient to connect their device and ensure it's online.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Recent Activity */}
              <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-600" />
                  Recent Activity
                </h3>
                {healthHistory.length > 0 ? (
                  <div className="space-y-3">
                    {healthHistory.slice(0, 5).map((record, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-800 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Activity className="w-4 h-4 text-gray-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                              HR: {record.heartRate} | SpO2: {record.spO2}% | Temp: {record.temperature?.toFixed(1) || '--'}°C
                            </p>
                            <p className="text-xs text-gray-500">
                              {format(new Date(record.timestamp), 'MMM dd, HH:mm')}
                            </p>
                          </div>
                        </div>
                        {record.heartRate > 100 || record.spO2 < 95 ? (
                          <TrendingUp className="w-4 h-4 text-red-600" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-green-600" />
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600 dark:text-gray-400">No activity history available</p>
                    <p className="text-sm text-gray-500 mt-1">Data will appear once the patient's device starts sending readings</p>
                  </div>
                )}
              </div>

              {/* Recent Alerts */}
              <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-700" />
                  Recent Alerts
                </h3>
                {healthHistory.filter(r => r.heartRate > 100 || r.spO2 < 95).length > 0 ? (
                  <div className="space-y-2">
                    {healthHistory.filter(r => r.heartRate > 100 || r.spO2 < 95).slice(0, 5).map((record, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-red-50 dark:bg-red-950/10 rounded border border-red-200 dark:border-red-900/30">
                        <AlertCircle className="w-4 h-4 text-red-700 dark:text-red-400 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                            {record.heartRate > 100 ? `High heart rate: ${record.heartRate} bpm` : ''}
                            {record.spO2 < 95 ? `Low oxygen: ${record.spO2}%` : ''}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {format(new Date(record.timestamp), 'MMM dd, yyyy HH:mm')}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-950/20 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Activity className="w-5 h-5 text-emerald-700" />
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">No alerts</p>
                    <p className="text-xs text-slate-500 mt-1">All vitals within normal range</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column - Quick Stats */}
            <div className="space-y-6">
              {/* Quick Stats */}
              <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">Quick Stats</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-700/50 rounded">
                    <span className="text-xs text-slate-600 dark:text-slate-400">Last Update</span>
                    <span className="font-medium text-sm text-slate-900 dark:text-slate-100">
                      {format(new Date(patient.lastUpdate), 'HH:mm')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-700/50 rounded">
                    <span className="text-xs text-slate-600 dark:text-slate-400">Total Readings</span>
                    <span className="font-medium text-sm text-slate-900 dark:text-slate-100">{healthHistory.length}</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-700/50 rounded">
                    <span className="text-xs text-slate-600 dark:text-slate-400">Alerts</span>
                    <span className="font-medium text-sm text-slate-900 dark:text-slate-100">
                      {healthHistory.filter(r => r.heartRate > 100 || r.spO2 < 95).length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-700/50 rounded">
                    <span className="text-xs text-slate-600 dark:text-slate-400">Clinical Notes</span>
                    <span className="font-medium text-sm text-slate-900 dark:text-slate-100">{notes.length}</span>
                  </div>
                </div>
              </div>

              {/* Patient Info */}
              <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">Patient Information</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Device ID</p>
                    <p className="font-mono text-sm font-medium text-slate-900 dark:text-slate-100">{patient.id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Email</p>
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{patient.email || 'Not available'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Status</p>
                    <p className={`text-sm font-medium ${patient.status === 'online' ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400'}`}>
                      {patient.status === 'online' ? 'Online' : 'Offline'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Last Update</p>
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {format(new Date(patient.lastUpdate), 'MMM dd, yyyy HH:mm')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">Risk Level</p>
                    <span className={`inline-block px-2.5 py-1 rounded text-xs font-medium ${
                      patient.risk === 'HIGH' ? 'bg-red-100 dark:bg-red-950/30 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-900' :
                      patient.risk === 'MEDIUM' ? 'bg-amber-100 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900' :
                      'bg-emerald-100 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900'
                    }`}>
                      {patient.risk}
                    </span>
                  </div>
                </div>

                {/* Fix Patient Data Button - Show if name or email is missing */}
                {(patient.name.includes('Patient (') || !patient.email) && (
                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <p className="text-xs text-amber-700 dark:text-amber-400 mb-3 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      Patient data incomplete
                    </p>
                    <FixPatientData 
                      deviceId={patient.id} 
                      onFixed={onClose}
                    />
                  </div>
                )}
              </div>

            </div>
          </div>
          )}

          {/* Vitals Tab */}
          {activeTab === 'vitals' && (
            <div className="space-y-6">
              {/* Current Vitals - Large Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <Heart className="w-10 h-10 text-rose-700 dark:text-rose-400" />
                    {patient.healthData?.heartRate > 0 && getVitalStatus(patient.healthData?.heartRate || 0, 'heartRate').status !== 'normal' && (
                      <AlertCircle className={`w-5 h-5 ${getVitalStatus(patient.healthData?.heartRate || 0, 'heartRate').color}`} />
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">Heart Rate</p>
                  <p className="text-4xl font-semibold text-slate-900 dark:text-slate-100 mb-1">
                    {patient.healthData?.heartRate || '--'}
                  </p>
                  <p className="text-xs text-slate-500">bpm</p>
                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <p className={`text-xs font-medium ${getVitalStatus(patient.healthData?.heartRate || 0, 'heartRate').color}`}>
                      {getVitalStatus(patient.healthData?.heartRate || 0, 'heartRate').status.toUpperCase()}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">Normal: 60-100 bpm</p>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <Wind className="w-10 h-10 text-sky-700 dark:text-sky-400" />
                    {patient.healthData?.spO2 > 0 && getVitalStatus(patient.healthData?.spO2 || 0, 'spO2').status !== 'normal' && (
                      <AlertCircle className={`w-5 h-5 ${getVitalStatus(patient.healthData?.spO2 || 0, 'spO2').color}`} />
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">Blood Oxygen</p>
                  <p className="text-4xl font-semibold text-slate-900 dark:text-slate-100 mb-1">
                    {patient.healthData?.spO2 || '--'}
                  </p>
                  <p className="text-xs text-slate-500">%</p>
                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <p className={`text-xs font-medium ${getVitalStatus(patient.healthData?.spO2 || 0, 'spO2').color}`}>
                      {getVitalStatus(patient.healthData?.spO2 || 0, 'spO2').status.toUpperCase()}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">Normal: 95-100%</p>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <Thermometer className="w-10 h-10 text-orange-700 dark:text-orange-400" />
                    {patient.healthData?.temperature > 0 && getVitalStatus(patient.healthData?.temperature || 0, 'temperature').status !== 'normal' && (
                      <AlertCircle className={`w-5 h-5 ${getVitalStatus(patient.healthData?.temperature || 0, 'temperature').color}`} />
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">Temperature</p>
                  <p className="text-4xl font-semibold text-slate-900 dark:text-slate-100 mb-1">
                    {patient.healthData?.temperature ? (patient.healthData.temperature).toFixed(1) : '--'}
                  </p>
                  <p className="text-xs text-slate-500">°C</p>
                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <p className={`text-xs font-medium ${getVitalStatus(patient.healthData?.temperature || 0, 'temperature').color}`}>
                      {getVitalStatus(patient.healthData?.temperature || 0, 'temperature').status.toUpperCase()}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">Normal: 36.1-37.2°C</p>
                  </div>
                </div>
              </div>

              {/* No Data Warning */}
              {(!patient.healthData?.heartRate && !patient.healthData?.spO2 && !patient.healthData?.temperature) && (
                <div className="bg-amber-50 dark:bg-amber-950/10 border border-amber-200 dark:border-amber-900/30 rounded-lg p-6">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-700 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-amber-900 dark:text-amber-100 text-base">No Health Data Available</p>
                      <p className="text-sm text-amber-800 dark:text-amber-300 mt-1">
                        This patient hasn't connected their device yet or no data has been received. 
                        Ask the patient to connect their device and ensure it's online.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Trend Information */}
              {healthHistory.length > 0 && (
                <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">7-Day Trends</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                      <Heart className="w-5 h-5 text-rose-700 dark:text-rose-400 mx-auto mb-2" />
                      <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Avg Heart Rate</p>
                      <p className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                        {Math.round(healthHistory.reduce((sum, r) => sum + r.heartRate, 0) / healthHistory.length)}
                      </p>
                      <p className="text-xs text-slate-500">bpm</p>
                    </div>
                    <div className="text-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                      <Wind className="w-5 h-5 text-sky-700 dark:text-sky-400 mx-auto mb-2" />
                      <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Avg Blood O2</p>
                      <p className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                        {Math.round(healthHistory.reduce((sum, r) => sum + r.spO2, 0) / healthHistory.length)}
                      </p>
                      <p className="text-xs text-slate-500">%</p>
                    </div>
                    <div className="text-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                      <Thermometer className="w-5 h-5 text-orange-700 dark:text-orange-400 mx-auto mb-2" />
                      <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Avg Temperature</p>
                      <p className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                        {(healthHistory.reduce((sum, r) => sum + (r.temperature || 0), 0) / healthHistory.length).toFixed(1)}
                      </p>
                      <p className="text-xs text-slate-500">°C</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* History Tab */}
          {activeTab === 'history' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-6 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-700" />
                  Complete Activity Timeline
                </h3>
                {healthHistory.length > 0 ? (
                  <div className="space-y-4">
                    {healthHistory.map((record, index) => {
                      const isToday = format(new Date(record.timestamp), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
                      const isYesterday = format(new Date(record.timestamp), 'yyyy-MM-dd') === format(new Date(Date.now() - 86400000), 'yyyy-MM-dd');
                      const showDateHeader = index === 0 || format(new Date(record.timestamp), 'yyyy-MM-dd') !== format(new Date(healthHistory[index - 1].timestamp), 'yyyy-MM-dd');
                      
                      return (
                        <div key={index}>
                          {showDateHeader && (
                            <div className="flex items-center gap-3 mb-3 mt-6 first:mt-0">
                              <div className="h-px bg-slate-300 dark:bg-slate-600 flex-1" />
                              <span className="text-xs font-medium text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                                {isToday ? 'Today' : isYesterday ? 'Yesterday' : format(new Date(record.timestamp), 'MMM dd, yyyy')}
                              </span>
                              <div className="h-px bg-slate-300 dark:bg-slate-600 flex-1" />
                            </div>
                          )}
                          <div className="flex items-start gap-4 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                            <div className="flex-shrink-0 w-14 text-center">
                              <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                                {format(new Date(record.timestamp), 'HH:mm')}
                              </p>
                              <p className="text-xs text-slate-500">
                                {format(new Date(record.timestamp), 'a')}
                              </p>
                            </div>
                            <div className="flex-1 grid grid-cols-3 gap-4">
                              <div className="flex items-center gap-2">
                                <Heart className={`w-4 h-4 ${record.heartRate > 100 || record.heartRate < 60 ? 'text-red-700' : 'text-slate-600'}`} />
                                <div>
                                  <p className="text-xs text-slate-500">Heart Rate</p>
                                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{record.heartRate} bpm</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Wind className={`w-4 h-4 ${record.spO2 < 95 ? 'text-red-700' : 'text-slate-600'}`} />
                                <div>
                                  <p className="text-xs text-slate-500">Blood O2</p>
                                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{record.spO2}%</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Thermometer className={`w-4 h-4 ${record.temperature && (record.temperature < 36.1 || record.temperature > 37.2) ? 'text-amber-700' : 'text-slate-600'}`} />
                                <div>
                                  <p className="text-xs text-slate-500">Temperature</p>
                                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{record.temperature?.toFixed(1) || '--'}°C</p>
                                </div>
                              </div>
                            </div>
                            {(record.heartRate > 100 || record.spO2 < 95) && (
                              <AlertCircle className="w-4 h-4 text-red-700 flex-shrink-0" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Clock className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                    <p className="text-base text-slate-600 dark:text-slate-400">No activity history available</p>
                    <p className="text-sm text-slate-500 mt-1">Data will appear once the patient's device starts sending readings</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Clinical Notes Tab */}
          {activeTab === 'notes' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-slate-700" />
                    Clinical Notes
                  </h3>
                  <button
                    onClick={() => setShowNotesModal(true)}
                    className="px-4 py-2 bg-slate-700 hover:bg-slate-800 text-white rounded-lg transition-colors flex items-center gap-2 text-sm"
                  >
                    <FileText className="w-4 h-4" />
                    Add New Note
                  </button>
                </div>
                {notes.length > 0 ? (
                  <div className="space-y-3">
                    {notes.map((noteItem, index) => (
                      <div
                        key={index}
                        className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-600 hover:shadow-sm transition-shadow"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-slate-600 dark:text-slate-400 flex-shrink-0" />
                            <span className="text-xs font-medium text-slate-900 dark:text-slate-100">
                              Clinical Note #{notes.length - index}
                            </span>
                          </div>
                          <span className="text-xs text-slate-500 bg-white dark:bg-slate-800 px-2 py-0.5 rounded">
                            {format(new Date(noteItem.timestamp), 'MMM dd, yyyy HH:mm')}
                          </span>
                        </div>
                        <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed pl-6">
                          {noteItem.note}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FileText className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                    <p className="text-base text-slate-600 dark:text-slate-400">No clinical notes yet</p>
                    <p className="text-sm text-slate-500 mt-1 mb-4">Add your first note to track patient observations and care plans</p>
                    <button
                      onClick={() => setShowNotesModal(true)}
                      className="px-5 py-2.5 bg-slate-700 hover:bg-slate-800 text-white rounded-lg transition-colors inline-flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4" />
                      Add First Note
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Quick Actions Tab */}
          {activeTab === 'actions' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-6">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button 
                    onClick={handleCall}
                    className="flex flex-col items-center justify-center gap-3 p-6 bg-slate-700 hover:bg-slate-800 text-white rounded-lg transition-all shadow-sm hover:shadow-md"
                  >
                    <Phone className="w-10 h-10" />
                    <span className="text-base font-medium">Call Patient</span>
                    <span className="text-xs opacity-80">Initiate voice call</span>
                  </button>
                  
                  <button 
                    onClick={() => setShowAppointment(true)}
                    className="flex flex-col items-center justify-center gap-3 p-6 bg-slate-700 hover:bg-slate-800 text-white rounded-lg transition-all shadow-sm hover:shadow-md"
                  >
                    <Calendar className="w-10 h-10" />
                    <span className="text-base font-medium">Schedule Appointment</span>
                    <span className="text-xs opacity-80">Book consultation</span>
                  </button>
                  
                  <button 
                    onClick={() => setShowAdvancedMessaging(true)}
                    className="flex flex-col items-center justify-center gap-3 p-6 bg-slate-700 hover:bg-slate-800 text-white rounded-lg transition-all shadow-sm hover:shadow-md"
                  >
                    <MessageSquare className="w-10 h-10" />
                    <span className="text-base font-medium">Send Message</span>
                    <span className="text-xs opacity-80">Professional messaging</span>
                  </button>
                  
                  <button 
                    onClick={() => setShowPrescription(true)}
                    className="flex flex-col items-center justify-center gap-3 p-6 bg-slate-700 hover:bg-slate-800 text-white rounded-lg transition-all shadow-sm hover:shadow-md"
                  >
                    <Pill className="w-10 h-10" />
                    <span className="text-base font-medium">Write Prescription</span>
                    <span className="text-xs opacity-80">Digital prescription</span>
                  </button>
                  
                  <button 
                    onClick={() => setShowNotesModal(true)}
                    className="flex flex-col items-center justify-center gap-3 p-6 bg-slate-700 hover:bg-slate-800 text-white rounded-lg transition-all shadow-sm hover:shadow-md"
                  >
                    <FileText className="w-10 h-10" />
                    <span className="text-base font-medium">Add Clinical Notes</span>
                    <span className="text-xs opacity-80">Private observations</span>
                  </button>
                  
                  <button 
                    onClick={handleExportReport}
                    className="flex flex-col items-center justify-center gap-3 p-6 bg-slate-700 hover:bg-slate-800 text-white rounded-lg transition-all shadow-sm hover:shadow-md"
                  >
                    <Download className="w-10 h-10" />
                    <span className="text-base font-medium">Export Report</span>
                    <span className="text-xs opacity-80">Download patient data</span>
                  </button>
                </div>
              </div>
            </div>
          )}
      </div>

      {/* Advanced Messaging System */}
      {showAdvancedMessaging && (
        <AdvancedMessagingSystem
          patient={patient}
          onClose={() => setShowAdvancedMessaging(false)}
          onSent={() => {
            // Refresh or update UI if needed
          }}
        />
      )}

      {/* Prescription Manager */}
      {showPrescription && (
        <PrescriptionManager
          patient={patient}
          onClose={() => setShowPrescription(false)}
          doctorInfo={{
            name: 'Dr. Healthcare Provider',
            qualification: 'MBBS, MD',
            registration: 'MCI-12345'
          }}
        />
      )}

      {/* Appointment Scheduler */}
      {showAppointment && (
        <AppointmentScheduler
          patient={patient}
          onClose={() => setShowAppointment(false)}
          doctorInfo={{
            name: 'Dr. Healthcare Provider',
            qualification: 'MBBS, MD'
          }}
        />
      )}

      {/* Notes Modal */}
      {showNotesModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60]" onClick={() => setShowNotesModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Add Note for {patient.name}</h3>
              <button onClick={() => setShowNotesModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add clinical notes, observations, or reminders..."
              className="w-full h-32 p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100 resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setShowNotesModal(false)}
                className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddNote}
                disabled={!note.trim() || sending}
                className="flex-1 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sending ? 'Saving...' : 'Add Note'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
