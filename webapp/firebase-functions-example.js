/**
 * Firebase Functions for Vapi.ai Integration
 * 
 * Deploy these functions to Firebase to create API endpoints
 * that Vapi can call to fetch user health data
 * 
 * Setup:
 * 1. npm install firebase-functions firebase-admin
 * 2. Create functions/index.js with this code
 * 3. firebase deploy --only functions
 */

const functions = require('firebase-functions');
const admin = require('firebase-admin');

// Initialize Firebase Admin
admin.initializeApp();
const db = admin.database();

/**
 * Verify User Endpoint
 * Called by Vapi to verify caller identity
 * 
 * POST /vapiVerifyUser
 * Body: { deviceId: "string", phoneNumber: "string" }
 */
exports.vapiVerifyUser = functions.https.onRequest(async (req, res) => {
  // Enable CORS
  res.set('Access-Control-Allow-Origin', '*');
  
  if (req.method === 'OPTIONS') {
    res.set('Access-Control-Allow-Methods', 'POST');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    res.status(204).send('');
    return;
  }

  try {
    const { deviceId, phoneNumber } = req.body.parameters || req.body;
    
    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: 'Device ID is required'
      });
    }

    // Get user info from device
    const userSnapshot = await db.ref(`devices/${deviceId}/user`).once('value');
    
    if (!userSnapshot.exists()) {
      return res.json({
        success: false,
        message: 'Device not found. Please check your device ID.'
      });
    }

    const userData = userSnapshot.val();
    
    return res.json({
      success: true,
      userId: userData.userId,
      email: userData.email,
      message: 'User verified successfully'
    });
    
  } catch (error) {
    console.error('Error verifying user:', error);
    return res.status(500).json({
      success: false,
      message: 'Verification failed. Please try again.'
    });
  }
});

/**
 * Get Current Health Data Endpoint
 * Called by Vapi when user asks about current vitals
 * 
 * POST /vapiGetCurrentHealth
 * Body: { deviceId: "string" }
 */
exports.vapiGetCurrentHealth = functions.https.onRequest(async (req, res) => {
  // Enable CORS
  res.set('Access-Control-Allow-Origin', '*');
  
  if (req.method === 'OPTIONS') {
    res.set('Access-Control-Allow-Methods', 'POST');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    res.status(204).send('');
    return;
  }

  try {
    const { deviceId } = req.body.parameters || req.body;
    
    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: 'Device ID is required'
      });
    }

    // Get current health data
    const healthSnapshot = await db.ref(`devices/${deviceId}/health_data/current`).once('value');
    
    if (!healthSnapshot.exists()) {
      return res.json({
        success: false,
        message: 'No health data available for this device.'
      });
    }

    const healthData = healthSnapshot.val();
    
    // Analyze health status
    const status = analyzeHealthStatus(healthData);
    
    return res.json({
      success: true,
      data: {
        heartRate: healthData.heartRate || 0,
        spO2: healthData.spO2 || 0,
        temperature: healthData.temperature || 0,
        timestamp: healthData.timestamp || Date.now(),
        status: status,
        readableStatus: formatHealthStatus(healthData)
      },
      message: 'Health data retrieved successfully'
    });
    
  } catch (error) {
    console.error('Error fetching health data:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch health data. Please try again.'
    });
  }
});

/**
 * Get Health History Endpoint
 * Called by Vapi when user asks about trends
 * 
 * POST /vapiGetHealthHistory
 * Body: { userId: "string", days: number }
 */
exports.vapiGetHealthHistory = functions.https.onRequest(async (req, res) => {
  // Enable CORS
  res.set('Access-Control-Allow-Origin', '*');
  
  if (req.method === 'OPTIONS') {
    res.set('Access-Control-Allow-Methods', 'POST');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    res.status(204).send('');
    return;
  }

  try {
    const { userId, days = 7 } = req.body.parameters || req.body;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    // Get health history
    const historySnapshot = await db.ref(`users/${userId}/health_history`).once('value');
    
    if (!historySnapshot.exists()) {
      return res.json({
        success: false,
        message: 'No health history available.'
      });
    }

    const historyData = historySnapshot.val();
    const historyArray = Object.values(historyData)
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, days * 24); // Approximate hourly readings

    // Generate summary
    const summary = generateHealthSummary(historyArray);
    
    return res.json({
      success: true,
      data: historyArray,
      summary: summary,
      message: `Retrieved ${historyArray.length} health records from the past ${days} days`
    });
    
  } catch (error) {
    console.error('Error fetching health history:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch health history. Please try again.'
    });
  }
});

/**
 * Helper Functions
 */

function analyzeHealthStatus(data) {
  const { heartRate, spO2, temperature } = data;
  const issues = [];
  
  if (heartRate < 60) issues.push('low heart rate');
  if (heartRate > 100) issues.push('high heart rate');
  if (spO2 < 95) issues.push('low oxygen level');
  if (temperature < 36.1) issues.push('low temperature');
  if (temperature > 37.2) issues.push('high temperature');
  
  if (issues.length === 0) {
    return 'normal';
  } else if (issues.length <= 1) {
    return 'attention';
  } else {
    return 'concern';
  }
}

function formatHealthStatus(data) {
  const { heartRate, spO2, temperature } = data;
  
  const parts = [];
  parts.push(`Heart rate is ${heartRate} beats per minute`);
  parts.push(`Blood oxygen level is ${spO2} percent`);
  parts.push(`Body temperature is ${temperature.toFixed(1)} degrees Celsius`);
  
  const status = analyzeHealthStatus(data);
  
  if (status === 'normal') {
    parts.push('All vitals are within normal range');
  } else if (status === 'attention') {
    parts.push('One vital needs attention');
  } else {
    parts.push('Multiple vitals need attention. Consider consulting a doctor');
  }
  
  return parts.join('. ') + '.';
}

function generateHealthSummary(history) {
  if (history.length === 0) {
    return {
      message: 'No data available',
      averageHeartRate: 0,
      averageSpO2: 0,
      averageTemperature: 0,
      readingsCount: 0
    };
  }
  
  const avgHeartRate = history.reduce((sum, h) => sum + h.heartRate, 0) / history.length;
  const avgSpO2 = history.reduce((sum, h) => sum + h.spO2, 0) / history.length;
  const avgTemp = history.reduce((sum, h) => sum + h.temperature, 0) / history.length;
  
  const minHeartRate = Math.min(...history.map(h => h.heartRate));
  const maxHeartRate = Math.max(...history.map(h => h.heartRate));
  
  return {
    message: `Over the past period, your average heart rate was ${Math.round(avgHeartRate)} BPM, ranging from ${minHeartRate} to ${maxHeartRate}. Your average oxygen level was ${Math.round(avgSpO2)} percent, and average temperature was ${avgTemp.toFixed(1)} degrees Celsius.`,
    averageHeartRate: Math.round(avgHeartRate),
    averageSpO2: Math.round(avgSpO2),
    averageTemperature: parseFloat(avgTemp.toFixed(1)),
    minHeartRate: minHeartRate,
    maxHeartRate: maxHeartRate,
    readingsCount: history.length
  };
}

/**
 * Deployment Instructions:
 * 
 * 1. Install Firebase CLI:
 *    npm install -g firebase-tools
 * 
 * 2. Login to Firebase:
 *    firebase login
 * 
 * 3. Initialize functions (if not already done):
 *    firebase init functions
 * 
 * 4. Copy this code to functions/index.js
 * 
 * 5. Install dependencies:
 *    cd functions
 *    npm install firebase-functions firebase-admin
 * 
 * 6. Deploy:
 *    firebase deploy --only functions
 * 
 * 7. Your endpoints will be:
 *    https://YOUR-PROJECT.cloudfunctions.net/vapiVerifyUser
 *    https://YOUR-PROJECT.cloudfunctions.net/vapiGetCurrentHealth
 *    https://YOUR-PROJECT.cloudfunctions.net/vapiGetHealthHistory
 * 
 * 8. Update these URLs in your Vapi dashboard function configurations
 */
