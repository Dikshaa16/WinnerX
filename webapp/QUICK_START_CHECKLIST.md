# 🚀 Quick Start Checklist - Phone AI Integration

## ✅ Pre-Integration (Already Done!)

- [x] API endpoints created (`src/api/vapiEndpoints.js`)
- [x] Phone support UI component created (`src/components/PhoneSupport.jsx`)
- [x] Dashboard updated with phone button
- [x] Configuration file ready (`vapi-config.json`)
- [x] Firebase functions example ready
- [x] Documentation complete

**Status: Your code is ready! No existing functionality affected.**

---

## 📋 Your Action Items (To Go Live)

### Phase 1: Vapi Setup (15 minutes)

- [ ] **Step 1.1**: Go to [vapi.ai](https://vapi.ai) and sign up
  - Use your work email
  - Verify email address
  - You get 10 free minutes!

- [ ] **Step 1.2**: Buy a phone number
  - Go to "Phone Numbers" in dashboard
  - Click "Buy Number"
  - Select India (for local rates)
  - Choose a number you like
  - Cost: ~$2-5/month

- [ ] **Step 1.3**: Write down your number
  ```
  My Vapi Phone Number: _______________________
  ```

### Phase 2: Configure AI Assistant (15 minutes)

- [ ] **Step 2.1**: Create assistant in Vapi dashboard
  - Go to "Assistants" → "Create Assistant"
  - Name: "TOBBY Health Assistant"

- [ ] **Step 2.2**: Set first message
  ```
  Hello! I'm TOBBY, your health assistant. I can help you 
  with your health data, appointments, and answer any 
  questions. May I have your device ID to access your 
  information?
  ```

- [ ] **Step 2.3**: Set system prompt (copy from `vapi-config.json`)

- [ ] **Step 2.4**: Configure voice
  - Provider: ElevenLabs
  - Voice: Rachel (or your choice)
  - Enable bilingual mode

- [ ] **Step 2.5**: Link phone number to assistant

### Phase 3: Deploy Backend (20 minutes)

- [ ] **Step 3.1**: Install Firebase CLI
  ```bash
  npm install -g firebase-tools
  ```

- [ ] **Step 3.2**: Login to Firebase
  ```bash
  firebase login
  ```

- [ ] **Step 3.3**: Initialize functions (if not done)
  ```bash
  cd webapp
  firebase init functions
  ```

- [ ] **Step 3.4**: Copy code to functions
  - Copy content from `firebase-functions-example.js`
  - Paste into `functions/index.js`

- [ ] **Step 3.5**: Install dependencies
  ```bash
  cd functions
  npm install firebase-functions firebase-admin
  ```

- [ ] **Step 3.6**: Deploy functions
  ```bash
  firebase deploy --only functions
  ```

- [ ] **Step 3.7**: Write down your function URLs
  ```
  Base URL: https://________.cloudfunctions.net
  
  Verify User: ___________________________/vapiVerifyUser
  Current Health: ________________________/vapiGetCurrentHealth
  Health History: ________________________/vapiGetHealthHistory
  ```

### Phase 4: Connect Vapi to Backend (10 minutes)

- [ ] **Step 4.1**: In Vapi assistant, add function #1
  - Name: `get_current_health_data`
  - Description: "Fetch user's current health vitals"
  - URL: Your `vapiGetCurrentHealth` URL
  - Parameters:
    ```json
    {
      "type": "object",
      "properties": {
        "deviceId": {
          "type": "string",
          "description": "User's device ID"
        }
      },
      "required": ["deviceId"]
    }
    ```

- [ ] **Step 4.2**: Add function #2
  - Name: `get_health_history`
  - Description: "Get user's health trends"
  - URL: Your `vapiGetHealthHistory` URL
  - Parameters:
    ```json
    {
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
    }
    ```

### Phase 5: Update Your Website (5 minutes)

- [ ] **Step 5.1**: Open `webapp/src/components/PhoneSupport.jsx`

- [ ] **Step 5.2**: Update lines 13-14 with your Vapi number
  ```javascript
  const SUPPORT_PHONE = '+1-XXX-XXX-XXXX'; // Your actual number
  const SUPPORT_PHONE_DISPLAY = 'XXX-XXX-XXXX'; // Formatted
  ```

- [ ] **Step 5.3**: Save the file

- [ ] **Step 5.4**: Build and deploy your website
  ```bash
  cd webapp
  npm run build
  firebase deploy
  ```

### Phase 6: Testing (10 minutes)

- [ ] **Step 6.1**: Test backend directly
  - Use Postman or curl
  - Call `/vapiVerifyUser` with a test device ID
  - Verify it returns user data

- [ ] **Step 6.2**: Test Vapi assistant
  - Call your Vapi phone number
  - Provide a test device ID
  - Ask "What's my heart rate?"
  - Verify AI responds with data

- [ ] **Step 6.3**: Test bilingual
  - Call again
  - Say "हिंदी में बताओ" (Tell me in Hindi)
  - Verify AI switches to Hindi

- [ ] **Step 6.4**: Test error handling
  - Call with invalid device ID
  - Verify AI handles gracefully

- [ ] **Step 6.5**: Test on mobile
  - Open your website on phone
  - Click "Call Support" button
  - Verify it opens phone dialer

### Phase 7: Go Live! (5 minutes)

- [ ] **Step 7.1**: Verify everything works

- [ ] **Step 7.2**: Announce to users
  - Add to website banner
  - Send email notification
  - Post on social media

- [ ] **Step 7.3**: Monitor calls
  - Check Vapi dashboard for call logs
  - Review Firebase function logs
  - Watch for errors

---

## 🎯 Quick Reference

### Important URLs
- Vapi Dashboard: https://dashboard.vapi.ai
- Firebase Console: https://console.firebase.google.com
- Your Website: ___________________________

### Important Files
- Phone UI: `webapp/src/components/PhoneSupport.jsx`
- API Logic: `webapp/src/api/vapiEndpoints.js`
- Backend: `webapp/functions/index.js`
- Config: `webapp/vapi-config.json`

### Support Resources
- Full Guide: `VAPI_SETUP_GUIDE.md`
- Flow Diagram: `PHONE_AI_FLOW_DIAGRAM.md`
- Summary: `PHONE_AI_INTEGRATION_SUMMARY.md`

---

## 💰 Cost Tracking

| Item | Monthly Cost | Notes |
|------|--------------|-------|
| Vapi Phone Number | $2-5 | One-time setup |
| Voice AI Calls | $0.05-0.10/min | Pay as you go |
| Firebase Functions | Free-$5 | Usually free tier |
| **Estimated Total** | **$15-30** | For ~100 calls/month |

---

## 🐛 Troubleshooting

### Issue: Can't see phone button on website
**Solution**: Clear browser cache and refresh

### Issue: AI can't access health data
**Solution**: 
1. Check Firebase function logs
2. Verify function URLs in Vapi
3. Test functions directly with Postman

### Issue: Bilingual not working
**Solution**: Enable "Multilingual" in Vapi assistant settings

### Issue: Phone number not working
**Solution**: Verify number is active and linked to assistant in Vapi

---

## ✨ Success Criteria

You'll know it's working when:
- ✅ Phone button appears on your website
- ✅ Clicking button opens phone dialer (mobile)
- ✅ Calling number connects to AI agent
- ✅ AI asks for device ID
- ✅ AI retrieves and speaks your health data
- ✅ AI responds in both English and Hindi
- ✅ Call logs appear in Vapi dashboard

---

## 🎉 Next Steps After Launch

Once basic integration works:
1. Add appointment booking via voice
2. Add medication reminders
3. Create custom responses for FAQs
4. Integrate emergency escalation
5. Add voice-based health tips
6. Collect user feedback
7. Optimize AI responses

---

## 📞 Need Help?

- **Vapi Support**: https://docs.vapi.ai
- **Vapi Discord**: https://discord.gg/vapi
- **Firebase Support**: https://firebase.google.com/support

---

**Total Time to Complete: ~60-75 minutes**

**Start with Phase 1 and work through each phase. You've got this!** 🚀

---

## 📝 Notes Section

Use this space to track your progress:

```
Started: ___/___/___
Vapi Account Created: ___/___/___
Phone Number: _______________________
Functions Deployed: ___/___/___
Testing Complete: ___/___/___
Went Live: ___/___/___

Issues Encountered:
_________________________________________________
_________________________________________________
_________________________________________________

Solutions Applied:
_________________________________________________
_________________________________________________
_________________________________________________
```
