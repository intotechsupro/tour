# 🚀 Quick APK Build Guide - Chandana Enterprise

## Step 1: Expo Account Setup (2 minutes)

### Option A: Create New Account
1. Visit: https://expo.dev/signup
2. Sign up with email
3. Verify your email

### Option B: Use Existing Account
- If you already have Expo account, skip to Step 2

---

## Step 2: Login to EAS (In your terminal)

```bash
# Go to frontend directory
cd /app/frontend

# Login with your Expo credentials
npx eas-cli login

# Enter your email and password when prompted
```

---

## Step 3: Build APK (One Command!)

### For Testing (Recommended First):
```bash
npx eas-cli build --platform android --profile preview --non-interactive
```

**Build Time:** 10-15 minutes  
**Output:** APK file (installable directly)

### For Production (Later):
```bash
npx eas-cli build --platform android --profile production
```

---

## Step 4: Download & Install

1. **Wait for build to complete** (you'll see progress in terminal)
2. **Download link will be provided** when build finishes
3. **Download APK** to your phone
4. **Install** the APK (enable "Unknown Sources" if needed)

---

## Alternative: Build in Background

If build takes too long, you can:

```bash
# Start build
npx eas-cli build --platform android --profile preview

# Check build status later
npx eas-cli build:list

# View build details
npx eas-cli build:view [BUILD_ID]
```

---

## ⚡ Super Quick Testing (No Build Needed!)

Don't want to wait for build? Test immediately:

1. Install **Expo Go** app: https://play.google.com/store/apps/details?id=host.exp.exponent
2. Open: https://dataentry-app-3.preview.emergentagent.com
3. Login with: UserID=`TESTDATA`, Password=`test123`

---

## 🆘 Troubleshooting

### "Not logged in"
```bash
npx eas-cli logout
npx eas-cli login
```

### "Project not configured"
```bash
npx eas-cli build:configure
```

### "Build failed"
- Check internet connection
- Verify app.json is correct
- Check EAS build logs: `npx eas-cli build:view [BUILD_ID]`

---

## 📧 Your Build Configuration

- **App Name:** Chandana Enterprise
- **Package:** com.chandanaenterprise.dataentry
- **Version:** 1.0.0
- **Platform:** Android
- **Output:** APK file

---

## ✅ After Download

1. Transfer APK to your phone
2. Enable "Install from Unknown Sources"
3. Tap APK to install
4. Open app and test!

**Backend URL:** App will connect to your live server
**Test Credentials:** UserID=`TESTDATA`, Password=`test123`

---

**Need help?** The build command will show you real-time progress and any errors!
