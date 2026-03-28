// Vapi.ai Integration - API Endpoints for Phone AI Agent
// These endpoints will be called by Vapi to fetch user health data during phone calls

import { database } from '../firebase';
import { ref, get } from 'firebase/database';

/**
 * Verify caller identity using phone number or patient ID
 * This should be called first in the Vapi conversation flow
 */
export const verifyUser = async (phoneNumber, patientId) => {
  try {
    // In production, you'd match phone number with user records
    // For now, we'll use patientId (deviceId) for verification
    const userRef = ref(database, `devices/${patientId}/user`);
    const snapshot = await get(userRef);
    
    if (snapshot.exists()) {
      return {
        success: true,
        userId: snapshot.val().userId,
        email: snapshot.val().email
      };
    }
    
    return { success: false, message: 'User not found' };
  } catch (error) {
    console.error('Error verifying user:', error);
    return { success: false, message: 'Verification failed' };
  }
};

/**
 * Get current health data for the authenticated user
 * Called by Vapi when user asks about their current health status
 */
export const getCurrentHealthData = async (deviceId) => {
  try {
    const healthRef = ref(database, `devices/${deviceId}/health_data/current`);
    const snapshot = await get(healthRef);
    
    if (snapshot.exists()) {
      const data = snapshot.val();
      return {
        success: true,
        data: {
          heartRate: data.heartRate || 0,
          spO2: data.spO2 || 0,
          temperature: data.temperature || 0,
          timestamp: data.timestamp || Date.now(),
          status: getHealthStatus(data)
        }
      };
    }
    
    return { success: false, message: 'No health data available' };
  } catch (error) {
    console.error('Error fetching health data:', error);
    return { success: false, message: 'Failed to fetch health data' };
  }
};

/**
 * Get health history for the user
 * Called when user asks about trends or past readings
 */
export const getHealthHistory = async (userId, days = 7) => {
  try {
    const historyRef = ref(database, `users/${userId}/health_history`);
    const snapshot = await get(historyRef);
    
    if (snapshot.exists()) {
      const data = snapshot.val();
      const historyArray = Object.values(data)
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, days * 24); // Approximate hourly readings
      
      return {
        success: true,
        data: historyArray,
        summary: generateHealthSummary(historyArray)
      };
    }
    
    return { success: false, message: 'No history available' };
  } catch (error) {
    console.error('Error fetching history:', error);
    return { success: false, message: 'Failed to fetch history' };
  }
};

/**
 * Helper function to determine health status
 */
const getHealthStatus = (data) => {
  const { heartRate, spO2, temperature } = data;
  
  const issues = [];
  
  if (heartRate < 60 || heartRate > 100) {
    issues.push('abnormal heart rate');
  }
  if (spO2 < 95) {
    issues.push('low oxygen level');
  }
  if (temperature < 36.1 || temperature > 37.2) {
    issues.push('abnormal temperature');
  }
  
  if (issues.length === 0) {
    return 'All vitals are normal';
  }
  
  return `Attention needed: ${issues.join(', ')}`;
};

/**
 * Generate a summary of health trends
 */
const generateHealthSummary = (history) => {
  if (history.length === 0) return 'No data available';
  
  const avgHeartRate = history.reduce((sum, h) => sum + h.heartRate, 0) / history.length;
  const avgSpO2 = history.reduce((sum, h) => sum + h.spO2, 0) / history.length;
  const avgTemp = history.reduce((sum, h) => sum + h.temperature, 0) / history.length;
  
  return {
    averageHeartRate: Math.round(avgHeartRate),
    averageSpO2: Math.round(avgSpO2),
    averageTemperature: avgTemp.toFixed(1),
    readingsCount: history.length
  };
};

// Export all functions for use in backend API
export default {
  verifyUser,
  getCurrentHealthData,
  getHealthHistory
};
