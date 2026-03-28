# Appointment & Message Troubleshooting Guide 🔧

## Issue
Appointments and messages sent by doctor are not visible on patient side.

## Solution Implemented ✅

### 1. Data Debugger Component
Created a new `DataDebugger.jsx` component that shows:
- Current Device ID
- Database paths being used
- Real-time count of appointments and messages
- Raw data preview
- Troubleshooting instructions

### 2. Added to Patient Dashboard
The debugger is now visible in the **Settings** tab of the patient dashboard.

---

## How to Use the Debugger 🔍

### Step 1: Patient Side
1. Login as patient
2. Go to **Settings** tab (bottom of sidebar)
3. You'll see the **Data Debugger** at the top
4. Note down your **Device ID** (copy it)

### Step 2: Doctor Side
1. Login as doctor
2. Make sure the patient is linked using the EXACT Device ID from Step 1
3. To link a patient:
   - Click "Link Patient" button
   - Enter the Device ID
   - Click "Link"

### Step 3: Send Test Data
1. As doctor, select the patient from the list
2. Send a test message or schedule an appointment
3. Go back to patient side
4. Refresh the Settings tab
5. Check the debugger - it should show:
   - ✅ Green checkmark if data is found
   - ❌ Red X if no data

---

## Database Structure 📊

### Appointments
```
patient_appointments/
  └── {deviceId}/
      └── {timestamp}/
          ├── patientId: deviceId
          ├── patientName: "Patient Name"
          ├── date: "2024-03-28"
          ├── time: "10:00"
          ├── type: "consultation"
          ├── location: "Clinic"
          ├── status: "scheduled"
          └── ...
```

### Messages
```
doctor_messages/
  └── {deviceId}/
      └── {timestamp}/
          ├── message: "Your message here"
          ├── from: "doctor"
          ├── read: false
          ├── priority: "normal"
          ├── category: "general"
          └── ...
```

---

## Common Issues & Solutions 🛠️

### Issue 1: Different Device IDs
**Problem**: Doctor is using a different Device ID than the patient

**Solution**:
1. Patient: Copy Device ID from Settings tab
2. Doctor: Use EXACT same Device ID when linking patient
3. Verify in debugger that counts increase after sending data

### Issue 2: Patient Not Linked
**Problem**: Doctor hasn't linked the patient yet

**Solution**:
1. Doctor: Go to "Link Patient" section
2. Enter patient's Device ID
3. Click "Link Patient"
4. Patient should now appear in doctor's patient list

### Issue 3: Firebase Rules
**Problem**: Firebase security rules might be blocking writes

**Solution**:
Check `database.rules.json`:
```json
{
  "rules": {
    "patient_appointments": {
      "$deviceId": {
        ".read": true,
        ".write": true
      }
    },
    "doctor_messages": {
      "$deviceId": {
        ".read": true,
        ".write": true
      }
    }
  }
}
```

### Issue 4: Cache/Refresh Issue
**Problem**: Data is there but not showing

**Solution**:
1. Hard refresh browser (Ctrl+Shift+R or Cmd+Shift+R)
2. Clear browser cache
3. Logout and login again
4. Check debugger in Settings tab

---

## Testing Checklist ✅

### Patient Side
- [ ] Login as patient
- [ ] Go to Settings tab
- [ ] See Data Debugger component
- [ ] Copy Device ID
- [ ] Share Device ID with doctor

### Doctor Side
- [ ] Login as doctor
- [ ] Link patient using Device ID
- [ ] Patient appears in patient list
- [ ] Select patient
- [ ] Send test message
- [ ] Schedule test appointment

### Verification
- [ ] Go back to patient side
- [ ] Refresh Settings tab
- [ ] Debugger shows: Appointments > 0
- [ ] Debugger shows: Messages > 0
- [ ] Go to Appointments tab - see appointment
- [ ] Go to Messages tab - see message

---

## Debug Information to Collect 📝

If issue persists, collect this information:

### From Patient Side (Settings Tab)
1. Device ID: `_______________`
2. Appointments Count: `___`
3. Messages Count: `___`
4. Screenshot of debugger

### From Doctor Side
1. Linked patients list (screenshot)
2. Patient ID being used: `_______________`
3. Screenshot of appointment scheduler
4. Screenshot of message sender

### Firebase Console
1. Go to Firebase Console
2. Navigate to Realtime Database
3. Check paths:
   - `patient_appointments/{deviceId}`
   - `doctor_messages/{deviceId}`
4. Screenshot of data structure

---

## Quick Fix Commands 🚀

### If you have Firebase CLI access:

```bash
# Check if data exists
firebase database:get /patient_appointments/{deviceId}
firebase database:get /doctor_messages/{deviceId}

# Set test data
firebase database:set /patient_appointments/{deviceId}/test '{"test": true}'
```

---

## Expected Behavior ✨

### When Working Correctly:

1. **Doctor schedules appointment**
   - Data saved to `patient_appointments/{deviceId}`
   - Notification sent to `doctor_messages/{deviceId}`
   - Patient sees appointment in Appointments tab
   - Patient sees notification in Messages tab

2. **Doctor sends message**
   - Data saved to `doctor_messages/{deviceId}`
   - Patient sees message in Messages tab
   - Unread count increases

3. **Data Debugger shows**:
   - ✅ Green checkmarks
   - Correct counts
   - Raw data in preview

---

## Files Modified 📁

1. `webapp/src/components/DataDebugger.jsx` - NEW
2. `webapp/src/components/Dashboard.jsx` - Added debugger to settings
3. `webapp/APPOINTMENT_MESSAGE_TROUBLESHOOTING.md` - This guide

---

## Next Steps 🎯

1. Open patient dashboard
2. Go to Settings tab
3. Use the Data Debugger
4. Follow the troubleshooting steps above
5. If issue persists, collect debug information and check Firebase Console

---

## Support 💬

If you're still experiencing issues:
1. Check the Data Debugger output
2. Verify Device IDs match exactly
3. Check Firebase Console for data
4. Ensure patient is linked in doctor dashboard
5. Try with a fresh patient-doctor pair

---

**Remember**: The Device ID must be EXACTLY the same on both doctor and patient sides! 🔑

