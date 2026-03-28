# 🔥 Firebase Database Rules Setup

## 🚨 Error: Permission Denied

You're seeing this error because Firebase Realtime Database rules need to be updated to allow doctor-patient linking.

---

## ✅ Solution: Update Firebase Rules

### Step 1: Go to Firebase Console

1. Open: https://console.firebase.google.com
2. Select your project: **tobby-b6e07**
3. Click **"Realtime Database"** in left sidebar
4. Click **"Rules"** tab at the top

### Step 2: Replace Rules

Copy and paste these rules:

```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid"
      }
    },
    "devices": {
      "$deviceId": {
        ".read": true,
        ".write": true,
        "user": {
          ".read": true,
          ".write": true
        },
        "health_data": {
          ".read": true,
          ".write": true
        },
        "status": {
          ".read": true,
          ".write": true
        },
        "commands": {
          ".read": true,
          ".write": true
        }
      }
    },
    "doctor_patients": {
      "$doctorId": {
        ".read": "$doctorId === auth.uid",
        ".write": "$doctorId === auth.uid"
      }
    },
    "doctor_alerts": {
      "$doctorId": {
        ".read": "$doctorId === auth.uid",
        ".write": true
      }
    },
    "doctor_messages": {
      "$patientId": {
        ".read": true,
        ".write": true
      }
    },
    "doctor_notes": {
      "$patientId": {
        ".read": true,
        ".write": true
      }
    }
  }
}
```

### Step 3: Publish Rules

1. Click **"Publish"** button (top right)
2. Confirm the changes
3. Wait for "Rules published successfully" message

---

## 📋 What These Rules Do:

### `users` - User Profiles
- Users can only read/write their own data
- Stores user role (patient/doctor)

### `devices` - Health Devices
- **Read**: Anyone can read (so doctors can see patient data)
- **Write**: Anyone can write (so devices can update data)
- Stores health data, status, commands

### `doctor_patients` - Doctor-Patient Links
- **Read**: Only the doctor can read their patient list
- **Write**: Only the doctor can add/remove patients
- Stores array of Device IDs

### `doctor_alerts` - Critical Alerts
- **Read**: Only the doctor can read their alerts
- **Write**: Anyone can write (so system can create alerts)
- Stores critical health alerts

### `doctor_messages` - Doctor Messages to Patients
- **Read**: Anyone can read (so patients can see messages)
- **Write**: Anyone can write (so doctors can send messages)
- Stores messages from doctors to patients

### `doctor_notes` - Clinical Notes
- **Read**: Anyone can read (so doctors can view notes)
- **Write**: Anyone can write (so doctors can add notes)
- Stores clinical observations and notes

---

## 🎯 Visual Guide:

### Firebase Console Steps:

```
1. Firebase Console
   ↓
2. Select Project: tobby-b6e07
   ↓
3. Realtime Database (left sidebar)
   ↓
4. Rules tab (top)
   ↓
5. Paste the rules above
   ↓
6. Click "Publish"
   ↓
7. Done! ✅
```

---

## 🧪 Test After Updating:

1. **Refresh your app** (Ctrl+R or Cmd+R)
2. **Try linking patient again**:
   - Click "+ Add Patient"
   - Enter Device ID
   - Click "Link Patient"
3. **Should see**: ✅ "Patient linked successfully!"
4. **Patient should appear** in your dashboard

---

## 🔐 Security Notes:

### Current Rules (Development):
- Devices are open for read/write
- Good for development and testing
- Easy for ESP32 devices to send data

### Production Rules (Later):
You'll want to add:
- Device authentication
- Rate limiting
- Data validation
- Stricter access control

### For Hackathon:
Current rules are PERFECT! They allow:
- Patients to see their data
- Doctors to monitor patients
- Devices to send data
- System to create alerts

---

## 🚨 Common Issues:

### Issue: "Still getting permission denied"
**Solution**: 
1. Make sure you clicked "Publish"
2. Wait 10 seconds for rules to propagate
3. Refresh your app
4. Clear browser cache (Ctrl+Shift+Delete)

### Issue: "Rules won't save"
**Solution**:
1. Check JSON syntax (no trailing commas)
2. Make sure you're in the right project
3. Check you have owner/editor permissions

### Issue: "Can't find Rules tab"
**Solution**:
1. Make sure you're in "Realtime Database" (not Firestore)
2. Look for tabs: Data | Rules | Backups | Usage
3. Click "Rules"

---

## 📊 Database Structure (For Reference):

After rules are set, your database will look like:

```json
{
  "users": {
    "doctor_uid_123": {
      "role": "doctor"
    },
    "patient_uid_456": {
      "role": "patient"
    }
  },
  
  "devices": {
    "TEST001": {
      "user": {
        "userId": "patient_uid_456",
        "email": "patient@test.com"
      },
      "health_data": {
        "current": {
          "heartRate": 75,
          "spO2": 98,
          "temperature": 36.8
        }
      },
      "status": {
        "online": true
      }
    }
  },
  
  "doctor_patients": {
    "doctor_uid_123": ["TEST001", "TEST002"]
  },
  
  "doctor_alerts": {
    "doctor_uid_123": {
      "alert_1": {
        "patientName": "Patient Name",
        "message": "SpO2 dropped to 85%",
        "timestamp": 1234567890
      }
    }
  },
  
  "doctor_messages": {
    "TEST001": {
      "1234567890": {
        "message": "Please take your medication",
        "timestamp": 1234567890,
        "from": "doctor",
        "read": false
      }
    }
  },
  
  "doctor_notes": {
    "TEST001": {
      "1234567891": {
        "note": "Patient showing improvement",
        "timestamp": 1234567891,
        "patientName": "Patient Name"
      }
    }
  }
}
```

---

## ✅ Quick Checklist:

- [ ] Opened Firebase Console
- [ ] Selected correct project (tobby-b6e07)
- [ ] Clicked "Realtime Database"
- [ ] Clicked "Rules" tab
- [ ] Pasted new rules
- [ ] Clicked "Publish"
- [ ] Saw success message
- [ ] Refreshed app
- [ ] Tested patient linking
- [ ] It works! 🎉

---

## 🎯 After Rules Are Updated:

You should be able to:
- ✅ Link patients to doctor account
- ✅ See patient list in doctor dashboard
- ✅ View patient health data
- ✅ See risk calculations
- ✅ Get critical alerts
- ✅ Monitor multiple patients

---

## 📞 Still Having Issues?

If you still get "Permission denied" after updating rules:

1. **Check browser console** (F12) for exact error
2. **Verify rules published** - Go back to Rules tab, should show your new rules
3. **Check you're logged in** - Make sure you're authenticated
4. **Try different browser** - Sometimes cache issues
5. **Check Firebase project** - Make sure you're in the right project

---

**Update the rules now and your doctor dashboard will work perfectly!** 🚀

---

## 🎓 Understanding Firebase Rules:

### Read Permission:
- `".read": true` - Anyone can read
- `".read": "$uid === auth.uid"` - Only owner can read
- `".read": "auth != null"` - Any authenticated user can read

### Write Permission:
- `".write": true` - Anyone can write
- `".write": "$uid === auth.uid"` - Only owner can write
- `".write": "auth != null"` - Any authenticated user can write

### For Our App:
- **Devices**: Open read/write (for ESP32 and doctors)
- **Users**: Private (only owner)
- **Doctor-Patients**: Private (only that doctor)
- **Alerts**: Doctors can read, system can write

---

**Go update those rules and you'll be all set!** 🔥✨
