# Twilio + Vapi Setup for India 🇮🇳

## Why Twilio for India?

Vapi doesn't directly provide Indian phone numbers, so you need to:
1. Buy an Indian number from Twilio
2. Connect it to Vapi
3. Vapi handles all the AI voice processing

**Cost**: ~₹100-200/month for number + Vapi's per-minute charges

---

## Step-by-Step Setup

### Part 1: Twilio Account Setup (10 minutes)

#### 1.1 Create Twilio Account
1. Go to [twilio.com/try-twilio](https://www.twilio.com/try-twilio)
2. Sign up with your email
3. Verify your email and phone number
4. You'll get **free trial credit** (~$15)

#### 1.2 Complete India KYC (Required)
For Indian numbers, Twilio requires identity verification:
1. Go to Console → Regulatory Compliance
2. Click "Create Bundle"
3. Select "India - Local"
4. Upload documents:
   - **For Individual**: Aadhaar/PAN + Address Proof
   - **For Business**: GST Certificate + Business Registration
5. Wait for approval (usually 1-2 business days)

#### 1.3 Buy Indian Phone Number
Once KYC is approved:
1. Go to Phone Numbers → Buy a Number
2. Select:
   - **Country**: India (+91)
   - **Capabilities**: Voice ✓ (required)
   - **Number Type**: Local or Mobile
3. Search and select a number you like
4. Click "Buy" (~₹100-200/month)

#### 1.4 Save Your Credentials
Go to Console → Account Info and note:
```
Account SID: ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
Auth Token: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
Phone Number: +91 XXXXX XXXXX
```

---

### Part 2: Vapi Configuration (5 minutes)

#### 2.1 Import Twilio Number to Vapi
1. Log into [Vapi Dashboard](https://dashboard.vapi.ai)
2. Go to "Phone Numbers"
3. Click "Import Phone Number"
4. Select "Twilio" as provider

#### 2.2 Enter Twilio Credentials
Fill in the form:
```
Provider: Twilio
Account SID: [Your Twilio Account SID]
Auth Token: [Your Twilio Auth Token]
Phone Number: +91XXXXXXXXXX
```

#### 2.3 Link to Your Assistant
- Select "TOBBY Health Assistant" (the one you created)
- Click "Import"
- Vapi will generate a webhook URL

#### 2.4 Copy Webhook URL
You'll see something like:
```
https://api.vapi.ai/call/phone/[your-unique-id]
```
**Copy this URL** - you'll need it in the next step!

---

### Part 3: Connect Twilio to Vapi (5 minutes)

#### 3.1 Configure Twilio Webhook
1. Go back to Twilio Console
2. Navigate to: Phone Numbers → Manage → Active Numbers
3. Click on your Indian number

#### 3.2 Set Voice Configuration
Scroll to "Voice Configuration" section:

**A Call Comes In:**
- Select: **Webhook**
- URL: `https://api.vapi.ai/call/phone/[your-unique-id]`
  (paste the URL you copied from Vapi)
- Method: **HTTP POST**

**Primary Handler Fails:**
- Leave as default or set same webhook

#### 3.3 Save Configuration
- Click "Save" at the bottom
- Your number is now connected!

---

### Part 4: Test the Integration (5 minutes)

#### 4.1 Test Call
1. Call your Twilio number: +91 XXXXX XXXXX
2. You should hear: "Hello! I'm TOBBY, your health assistant..."
3. Provide a test device ID
4. Ask: "What's my heart rate?"
5. Verify AI responds with data

#### 4.2 Check Logs
- **Vapi Dashboard**: See call logs and transcripts
- **Twilio Console**: See call records and duration

#### 4.3 Test from Website
1. Update `PhoneSupport.jsx` with your Twilio number
2. Deploy your website
3. Click "Call Support" button
4. Verify it dials correctly

---

## Configuration Summary

### Your Setup:
```
┌─────────────────┐
│  User's Phone   │
└────────┬────────┘
         │ Calls +91 XXXXX XXXXX
         ▼
┌─────────────────┐
│     Twilio      │ ← Your Indian phone number
│   (India +91)   │
└────────┬────────┘
         │ Webhook
         ▼
┌─────────────────┐
│    Vapi.ai      │ ← AI voice processing
│  (AI Assistant) │
└────────┬────────┘
         │ API Calls
         ▼
┌─────────────────┐
│  Your Firebase  │ ← Health data
│    Backend      │
└─────────────────┘
```

---

## Cost Breakdown

### One-Time Costs:
| Item | Cost |
|------|------|
| Twilio Trial Credit | FREE ($15 credit) |
| Vapi Free Tier | FREE (10 minutes) |

### Monthly Costs:
| Item | Cost (INR) | Cost (USD) |
|------|-----------|-----------|
| Twilio Phone Number | ₹100-200 | ~$1-2 |
| Twilio Incoming Calls | ₹0.60/min | ~$0.0085/min |
| Vapi AI Processing | ₹4-8/min | ~$0.05-0.10/min |
| **Total per minute** | **₹5-9** | **~$0.06-0.12** |

### Example Monthly Cost:
- 100 calls × 3 minutes = 300 minutes
- Phone number: ₹150
- Call costs: 300 × ₹6 = ₹1,800
- **Total: ~₹2,000/month (~$25)**

---

## Update Your Website

### Edit PhoneSupport.jsx

Open `webapp/src/components/PhoneSupport.jsx` and update:

```javascript
// Line 13-14
const SUPPORT_PHONE = '+919876543210'; // Your Twilio number
const SUPPORT_PHONE_DISPLAY = '+91 98765 43210'; // Formatted for display
```

### Example:
If your Twilio number is `+91 9876543210`:
```javascript
const SUPPORT_PHONE = '+919876543210';
const SUPPORT_PHONE_DISPLAY = '+91 98765 43210';
```

---

## Troubleshooting

### Issue: "Number not verified" error
**Solution**: Complete Twilio India KYC verification

### Issue: Call connects but no AI response
**Solution**: 
1. Check webhook URL in Twilio is correct
2. Verify it's set to HTTP POST
3. Check Vapi assistant is linked to the number

### Issue: AI can't access health data
**Solution**: 
1. Deploy Firebase functions first
2. Update function URLs in Vapi
3. Test functions directly

### Issue: Poor call quality
**Solution**: 
1. Check internet connection
2. Try different Twilio number
3. Contact Twilio support

### Issue: High costs
**Solution**: 
1. Set call duration limits in Vapi
2. Add call recording opt-out
3. Monitor usage in dashboards

---

## Security Best Practices

### 1. Protect Credentials
Never commit these to Git:
- Twilio Account SID
- Twilio Auth Token
- Vapi API Key

Add to `.gitignore`:
```
.env
.env.local
twilio-credentials.json
```

### 2. Use Environment Variables
Create `.env` file:
```bash
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_PHONE_NUMBER=+919876543210
VAPI_API_KEY=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
```

### 3. Enable Call Recording (Optional)
In Twilio:
- Go to Voice → Settings → Call Recording
- Enable "Record all calls"
- Set retention period
- Ensure user consent

### 4. Set Up Alerts
In Twilio:
- Go to Monitor → Alerts
- Set up alerts for:
  - High usage
  - Failed calls
  - Unusual activity

---

## Advanced Features (Optional)

### 1. Call Forwarding to Human
If AI can't help, forward to human agent:
```javascript
// In Vapi assistant configuration
"fallback": {
  "type": "transfer",
  "phoneNumber": "+919876543210" // Your support team
}
```

### 2. Business Hours
Only accept calls during business hours:
```javascript
// In Twilio webhook
if (currentHour < 9 || currentHour > 18) {
  return "Sorry, we're closed. Please call back during business hours.";
}
```

### 3. Call Analytics
Track metrics:
- Average call duration
- Most common questions
- User satisfaction
- Peak call times

---

## Compliance (Important for Healthcare)

### India Healthcare Regulations:
1. **Data Privacy**: Comply with IT Act 2000
2. **Call Recording**: Get user consent
3. **Data Storage**: Keep health data in India
4. **Audit Logs**: Maintain for 3 years

### Vapi Compliance:
- HIPAA compliant infrastructure
- End-to-end encryption
- SOC 2 Type II certified
- GDPR compliant

### Your Responsibilities:
- Get user consent for call recording
- Inform users about AI assistant
- Provide opt-out option
- Maintain audit logs

---

## Quick Reference

### Important URLs:
- Twilio Console: https://console.twilio.com
- Vapi Dashboard: https://dashboard.vapi.ai
- Twilio India Docs: https://www.twilio.com/docs/phone-numbers/regulatory/india

### Support:
- Twilio Support: https://support.twilio.com
- Vapi Discord: https://discord.gg/vapi
- Twilio India KYC: support@twilio.com

### Files to Update:
1. `webapp/src/components/PhoneSupport.jsx` (lines 13-14)
2. `webapp/vapi-config.json` (phoneNumber field)
3. `webapp/.env` (add Twilio credentials)

---

## Checklist

- [ ] Create Twilio account
- [ ] Complete India KYC verification
- [ ] Buy Indian phone number (+91)
- [ ] Save Twilio credentials
- [ ] Import number to Vapi
- [ ] Link to TOBBY assistant
- [ ] Copy Vapi webhook URL
- [ ] Configure Twilio webhook
- [ ] Deploy Firebase functions
- [ ] Update PhoneSupport.jsx
- [ ] Test call flow
- [ ] Test health data access
- [ ] Test bilingual support
- [ ] Go live!

---

## Next Steps

1. **Start with Twilio**: Sign up and complete KYC (takes 1-2 days)
2. **While waiting**: Deploy Firebase functions and test them
3. **Once approved**: Buy number and connect to Vapi
4. **Test thoroughly**: Make test calls before going live
5. **Launch**: Update website and announce to users

**Total setup time: ~30 minutes (after KYC approval)**

---

**You're all set! The Twilio + Vapi combination gives you a professional phone AI system for India.** 🚀🇮🇳
