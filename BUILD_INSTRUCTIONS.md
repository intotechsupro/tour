# 📱 Chandana Enterprise App - Build Instructions

## ✅ Your App is Ready!

**App Name:** Chandana Enterprise  
**Version:** 1.0.0  
**Package:** com.chandanaenterprise.dataentry  
**Developer Credit:** ✅ Added (Login & Dashboard screens)

---

## 🚀 Method 1: Download APK (Using EAS Build Service)

### Prerequisites:
1. Create a FREE Expo account at: https://expo.dev/signup
2. Install EAS CLI (already done in your project)

### Steps to Build APK:

```bash
# Navigate to frontend directory
cd /app/frontend

# Login to your Expo account
npx eas-cli login

# Configure the project (first time only)
npx eas-cli build:configure

# Build Android APK (Preview Build - Fast)
npx eas-cli build --platform android --profile preview

# OR Build Development APK (For testing)
npx eas-cli build --platform android --profile development
```

**Build Time:** 10-15 minutes  
**Download:** You'll get a download link when build completes

---

## 📲 Method 2: Test Immediately (Using Expo Go)

**No build needed! Test right now:**

1. Install **Expo Go** app on your Android phone:
   - Download: https://play.google.com/store/apps/details?id=host.exp.exponent

2. Open this URL in your phone browser:
   ```
   https://dataentry-app-3.preview.emergentagent.com
   ```
   
3. Or scan QR code from Expo Go app

**Test Credentials:**
- UserID: `TESTDATA`
- Password: `test123`

---

## 🏭 Method 3: Production Build (For Google Play Store)

```bash
cd /app/frontend

# Build production APK
npx eas-cli build --platform android --profile production

# This creates a signed APK ready for Play Store
```

---

## 🔧 Backend Configuration

**Current Setup:**
- Your app connects to: `https://dataentry-app-3.preview.emergentagent.com/api`

**For Production:**
Update `/app/frontend/.env` file:
```
EXPO_PUBLIC_BACKEND_URL=https://chandanaenterprise.com/backpanel/api
```

Then rebuild the APK.

---

## 📝 What's Included:

✅ Login with UserID/Password  
✅ Login with OTP  
✅ Dashboard with application stats  
✅ Application list with search  
✅ QR Code scanning (Native camera)  
✅ Application details view  
✅ Status update functionality  
✅ "Developed by Supravat" credit on Login & Dashboard  
✅ Pull-to-refresh  
✅ Auto-refresh every 10 seconds  

---

## 🆘 Need Help?

**Common Issues:**

1. **"Not logged in to Expo"**
   - Run: `npx eas-cli login`
   - Enter your Expo account credentials

2. **"Build failed"**
   - Check app.json configuration
   - Ensure all dependencies are installed
   - Check EAS build logs

3. **"Can't install APK"**
   - Enable "Install from Unknown Sources" on Android
   - Check if APK is for correct architecture (ARM/x86)

---

## 📧 Support

For any issues, contact: [Your Support Email]

**App Version:** 1.0.0  
**Last Updated:** December 2024  
**Developed by:** Supravat
