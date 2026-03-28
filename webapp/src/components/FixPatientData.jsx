import React, { useState } from 'react';
import { database } from '../firebase';
import { ref, get, set } from 'firebase/database';
import { RefreshCw, Check, AlertCircle } from 'lucide-react';

export default function FixPatientData({ deviceId, onFixed }) {
  const [fixing, setFixing] = useState(false);
  const [result, setResult] = useState(null);

  const fixPatientData = async () => {
    setFixing(true);
    setResult(null);

    try {
      console.log('🔧 Fixing patient data for device:', deviceId);

      // Get device data
      const deviceRef = ref(database, `devices/${deviceId}`);
      const deviceSnapshot = await get(deviceRef);

      if (!deviceSnapshot.exists()) {
        setResult({ success: false, message: 'Device not found' });
        setFixing(false);
        return;
      }

      const device = deviceSnapshot.val();
      const userInfo = device.user || {};

      console.log('Current user info:', userInfo);

      // Check if we have userId
      if (!userInfo.userId) {
        setResult({ 
          success: false, 
          message: 'No userId found. Patient needs to reconnect their device.' 
        });
        setFixing(false);
        return;
      }

      // Get user data from users collection
      const userRef = ref(database, `users/${userInfo.userId}`);
      const userSnapshot = await get(userRef);

      if (!userSnapshot.exists()) {
        setResult({ 
          success: false, 
          message: 'User profile not found. Patient needs to log in again.' 
        });
        setFixing(false);
        return;
      }

      const userData = userSnapshot.val();
      console.log('User data found:', userData);

      // Update device user info with complete data
      const deviceUserRef = ref(database, `devices/${deviceId}/user`);
      await set(deviceUserRef, {
        userId: userInfo.userId,
        email: userData.email || userInfo.email || '',
        displayName: userData.displayName || userData.name || userData.email?.split('@')[0] || 'Patient',
        connectedAt: userInfo.connectedAt || Date.now(),
        updatedAt: Date.now()
      });

      console.log('✅ Patient data fixed!');
      setResult({ 
        success: true, 
        message: `Updated to: ${userData.displayName || userData.email?.split('@')[0]}` 
      });

      // Notify parent to refresh
      if (onFixed) {
        setTimeout(() => onFixed(), 1500);
      }

    } catch (error) {
      console.error('❌ Error fixing patient data:', error);
      setResult({ 
        success: false, 
        message: `Error: ${error.message}` 
      });
    } finally {
      setFixing(false);
    }
  };

  return (
    <div className="space-y-3">
      <button
        onClick={fixPatientData}
        disabled={fixing}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
      >
        {fixing ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin" />
            Fixing...
          </>
        ) : (
          <>
            <RefreshCw className="w-4 h-4" />
            Fix Patient Data
          </>
        )}
      </button>

      {result && (
        <div className={`p-3 rounded-lg border text-sm ${
          result.success
            ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400'
            : 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400'
        }`}>
          <div className="flex items-start gap-2">
            {result.success ? (
              <Check className="w-4 h-4 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            )}
            <p>{result.message}</p>
          </div>
        </div>
      )}

      <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
        <p>This will:</p>
        <ul className="list-disc list-inside space-y-0.5 ml-2">
          <li>Look up patient's user profile</li>
          <li>Update device with correct name & email</li>
          <li>Refresh the dashboard automatically</li>
        </ul>
      </div>
    </div>
  );
}
