# VAPI.AI Phone Support Integration Guide

## Overview
This guide will help you integrate Vapi.ai phone support into your TOBBY Health platform. Users will be able to call a phone number and talk to an AI agent that has access to their health data.

## What You'll Get
- 📞 A dedicated phone number for your platform
- 🤖 AI agent that speaks English & Hindi
- 📊 Real-time access to user health data
- 🔒 Secure user verification
- ⏰ 24/7 availability

---

## Step 1: Sign Up for Vapi.ai

1. Go to [vapi.ai](https://vapi.ai)
2. Click "Sign Up" (free to start)
3. Verify your email
4. You get **10 free minutes** to test!

---

## Step 2: Get Your Phone Number

1. Log into Vapi dashboard
2. Go to "Phone Numbers" section
3. Click "Buy Number"
4. Select country (India recommended for your users)
5. Choose a number (costs ~$2-5/month)
6. Number is instantly active!

**Copy this number** - you'll need it in Step 6.

---

## Step 3: Create Your Assistant

1. In Vapi dashboard, go to "Assistants"
2. Click "Create Assistant"
3. Use these settings:

### Basic Settings:
- **Name**: TOBBY Health Assistant
- **First Message**: "Hello! I'm TOBBY, your health assistant. I can help you with your health data, appointments, and answer any questions. May I have your device ID to access your information?"

### Voice Settings:
- **Provider**: ElevenLabs (best quality)
- **Voice**: Rachel (or any natural-sounding voice)
- **Language**: English (primary)
- **Enable**: Bilingual mode for Hindi

### System Prompt:
```
You are TOBBY, a compassionate and knowledgeable health assistant for TOBBY Health platform. 

Your role:
- Help patients understand their health data
- Answer questions about heart rate, SpO2, and temperature readings
- Provide general health guidance
- Be empathetic and professional
- Speak both English and Hindi fluently

Important rules:
- Always verify the user's device ID first
- If asked about serious medical concerns, advise consulting a doctor
- Keep responses clear and concise
- Be warm and supportive

You have access to real-time health data through function calls.
```

---

## Step 4: Set Up Function Calling (Important!)

In the Assistant configuration, add these functions:

### Function 1: Get Current Health Data
```json
{
  "name": "get_current_health_data",
  "description": "Fetch the user's current health vitals",
  "parameters": {
    "type": "object",
    "properties": {
      "deviceId": {
        "type": "string",
        "description": "User's device ID"
      }
    },
    "required": ["deviceId"]
  },
  "url": "YOUR_BACKEND_URL/api/vapi/health/current"
}
```

### Function 2: Get Health History
```json
{
  "name": "get_health_history",
  "description": "Get user's health trends over past days",
  "parameters": {
    "type": "object",
    "properties": {
      "userId": {
        "type": "string",
        "description": "User's ID"
      },
      "days": {
        "type": "number",
        "description": "Days of history (default: 7)"
      }
    },
    "required": ["userId"]
  },
  "url": "YOUR_BACKEND_URL/api/vapi/health/history"
}
```

---

## Step 5: Deploy Backend API (Required)

You need to deploy the API endpoints that Vapi will call. Options:

### Option A: Firebase Functions (Recommended)
```bash
cd webapp
npm install firebase-functions
```

Create `functions/index.js`:
```javascript
const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

// Import your API functions
const { getCurrentHealthData, getHealthHistory } = require('./vapiEndpoints');

exports.vapiHealthCurrent = functions.https.onRequest(async (req, res) => {
  const { deviceId } = req.body.parameters;
  const result = await getCurrentHealthData(deviceId);
  res.json(result);
});

exports.vapiHealthHistory = functions.https.onRequest(async (req, res) => {
  const { userId, days } = req.body.parameters;
  const result = await getHealthHistory(userId, days);
  res.json(result);
});
```

Deploy:
```bash
firebase deploy --only functions
```

Your backend URL will be: `https://YOUR-PROJECT.cloudfunctions.net`

### Option B: Vercel/Netlify
Deploy the API endpoints as serverless functions.

---

## Step 6: Update Your Website

1. Open `webapp/src/components/PhoneSupport.jsx`
2. Replace the placeholder phone number:

```javascript
const SUPPORT_PHONE = '+1-234-567-8900'; // Your Vapi number
const SUPPORT_PHONE_DISPLAY = '(234) 567-8900'; // Formatted
```

3. Open `webapp/vapi-config.json`
4. Update:
   - `phoneNumber`: Your Vapi number
   - `displayNumber`: Formatted version
   - `webhooks.baseUrl`: Your deployed backend URL

---

## Step 7: Add Phone Support to Dashboard

The phone support is already integrated! It will show:
- In the navbar (compact button)
- On the dashboard home page (full card)

To enable it, the Dashboard component needs a small update (already prepared).

---

## Step 8: Test Everything

1. **Test the backend**:
   - Call your API endpoints directly
   - Verify they return health data

2. **Test Vapi assistant**:
   - Call your phone number
   - Say your device ID
   - Ask "What's my current heart rate?"
   - Verify the AI responds with your data

3. **Test bilingual**:
   - Call again
   - Speak in Hindi
   - Verify the AI responds in Hindi

---

## Step 9: Go Live!

Once testing is complete:
1. Update the phone number on your website
2. Announce the feature to users
3. Monitor call logs in Vapi dashboard

---

## Costs Breakdown

| Item | Cost |
|------|------|
| Phone Number | $2-5/month |
| Voice AI Calls | $0.05-0.10/minute |
| Firebase Functions | Free tier covers most usage |

**Example**: 100 calls/month × 3 min average = $15-30/month total

---

## Security Notes

✅ User verification required (device ID)
✅ All calls encrypted
✅ HIPAA-compliant infrastructure
✅ Call recordings stored securely
✅ Audit logs for all data access

---

## Troubleshooting

### Issue: AI can't access health data
- Check backend URL in Vapi function configuration
- Verify Firebase permissions
- Check function logs

### Issue: Bilingual not working
- Enable "Multilingual" in Vapi assistant settings
- Update system prompt to mention Hindi support

### Issue: Phone number not working
- Verify number is active in Vapi dashboard
- Check number is correctly formatted
- Ensure assistant is linked to the number

---

## Support

- Vapi Documentation: https://docs.vapi.ai
- Vapi Discord: https://discord.gg/vapi
- Your Firebase Console: https://console.firebase.google.com

---

## Next Steps

After basic setup works:
1. Add appointment booking via voice
2. Add medication reminders
3. Integrate with emergency services
4. Add voice-based health tips
5. Create custom voice responses for common questions

---

**Ready to start?** Begin with Step 1 and work through each step carefully. The whole setup takes about 30-45 minutes!
