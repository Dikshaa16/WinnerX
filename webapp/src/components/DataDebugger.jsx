import React, { useState, useEffect } from 'react';
import { database } from '../firebase';
import { ref, onValue } from 'firebase/database';
import { AlertCircle, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

export default function DataDebugger({ deviceId, userRole }) {
  const [appointmentsData, setAppointmentsData] = useState(null);
  const [messagesData, setMessagesData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!deviceId) return;

    setLoading(true);

    // Listen to appointments
    const appointmentsRef = ref(database, `patient_appointments/${deviceId}`);
    const unsubscribeAppointments = onValue(appointmentsRef, (snapshot) => {
      setAppointmentsData(snapshot.val());
    });

    // Listen to messages
    const messagesRef = ref(database, `doctor_messages/${deviceId}`);
    const unsubscribeMessages = onValue(messagesRef, (snapshot) => {
      setMessagesData(snapshot.val());
      setLoading(false);
    });

    return () => {
      unsubscribeAppointments();
      unsubscribeMessages();
    };
  }, [deviceId]);

  if (!deviceId) {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-950/20 border-2 border-yellow-200 dark:border-yellow-800 rounded-xl p-6">
        <div className="flex items-center gap-3">
          <AlertCircle className="w-6 h-6 text-yellow-600" />
          <div>
            <h3 className="font-bold text-yellow-900 dark:text-yellow-100">No Device ID</h3>
            <p className="text-sm text-yellow-700 dark:text-yellow-300">Device ID is required to check data</p>
          </div>
        </div>
      </div>
    );
  }

  const appointmentCount = appointmentsData ? Object.keys(appointmentsData).length : 0;
  const messageCount = messagesData ? Object.keys(messagesData).length : 0;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border-2 border-blue-200 dark:border-blue-800 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
            <AlertCircle className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Data Debugger</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Check appointment & message sync</p>
          </div>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
        >
          <RefreshCw className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
      </div>

      {/* Device ID */}
      <div className="mb-6 p-4 bg-gray-50 dark:bg-slate-900 rounded-lg">
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Your Device ID:</p>
        <p className="font-mono text-lg font-bold text-gray-900 dark:text-gray-100 break-all">{deviceId}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          Role: <span className="font-semibold">{userRole}</span>
        </p>
      </div>

      {/* Database Paths */}
      <div className="mb-6">
        <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Database Paths:</h4>
        <div className="space-y-2">
          <div className="p-3 bg-purple-50 dark:bg-purple-950/20 rounded-lg border border-purple-200 dark:border-purple-800">
            <p className="text-xs text-purple-600 dark:text-purple-400 font-mono">
              patient_appointments/{deviceId}
            </p>
          </div>
          <div className="p-3 bg-teal-50 dark:bg-teal-950/20 rounded-lg border border-teal-200 dark:border-teal-800">
            <p className="text-xs text-teal-600 dark:text-teal-400 font-mono">
              doctor_messages/{deviceId}
            </p>
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="space-y-4">
        {/* Appointments Status */}
        <div className={`p-4 rounded-lg border-2 ${
          appointmentCount > 0
            ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800'
            : 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {appointmentCount > 0 ? (
                <CheckCircle className="w-6 h-6 text-green-600" />
              ) : (
                <XCircle className="w-6 h-6 text-red-600" />
              )}
              <div>
                <p className="font-bold text-gray-900 dark:text-gray-100">Appointments</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {appointmentCount > 0 
                    ? `${appointmentCount} appointment(s) found` 
                    : 'No appointments found'}
                </p>
              </div>
            </div>
            <span className={`text-2xl font-bold ${
              appointmentCount > 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {appointmentCount}
            </span>
          </div>
        </div>

        {/* Messages Status */}
        <div className={`p-4 rounded-lg border-2 ${
          messageCount > 0
            ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800'
            : 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {messageCount > 0 ? (
                <CheckCircle className="w-6 h-6 text-green-600" />
              ) : (
                <XCircle className="w-6 h-6 text-red-600" />
              )}
              <div>
                <p className="font-bold text-gray-900 dark:text-gray-100">Messages</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {messageCount > 0 
                    ? `${messageCount} message(s) found` 
                    : 'No messages found'}
                </p>
              </div>
            </div>
            <span className={`text-2xl font-bold ${
              messageCount > 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {messageCount}
            </span>
          </div>
        </div>
      </div>

      {/* Raw Data Preview */}
      {(appointmentsData || messagesData) && (
        <div className="mt-6">
          <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Raw Data Preview:</h4>
          <div className="space-y-3">
            {appointmentsData && (
              <details className="bg-gray-50 dark:bg-slate-900 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
                <summary className="cursor-pointer font-semibold text-sm text-gray-900 dark:text-gray-100">
                  Appointments Data ({appointmentCount})
                </summary>
                <pre className="mt-3 text-xs text-gray-600 dark:text-gray-400 overflow-x-auto">
                  {JSON.stringify(appointmentsData, null, 2)}
                </pre>
              </details>
            )}
            {messagesData && (
              <details className="bg-gray-50 dark:bg-slate-900 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
                <summary className="cursor-pointer font-semibold text-sm text-gray-900 dark:text-gray-100">
                  Messages Data ({messageCount})
                </summary>
                <pre className="mt-3 text-xs text-gray-600 dark:text-gray-400 overflow-x-auto">
                  {JSON.stringify(messagesData, null, 2)}
                </pre>
              </details>
            )}
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
        <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Troubleshooting:</h4>
        <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
          <li>1. Make sure doctor is using the SAME Device ID shown above</li>
          <li>2. Doctor should link patient using this exact Device ID</li>
          <li>3. When scheduling appointments, doctor must select the correct patient</li>
          <li>4. Check Firebase Console to verify data is being written</li>
          <li>5. Refresh this page after doctor sends data</li>
        </ul>
      </div>
    </div>
  );
}
