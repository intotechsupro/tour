# 🚀 Manual APK Build - Complete Steps

## Prerequisites Check ✅

Before starting, make sure you have:
- ✅ Expo account (create at: https://expo.dev/signup if you don't have)
- ✅ Internet connection
- ✅ Terminal access

---

## Step 1: Login to EAS

Open your terminal and run:

```bash
cd /app/frontend
npx eas-cli login
```

**You will be prompted for:**

```
Email or username: [Enter your Expo email]
Password: [Enter your password]
```

**After successful login, you'll see:**
```
✔ Logged in as [your-username]
```

---

## Step 2: Start APK Build

Once logged in, run this command:

```bash
npx eas-cli build --platform android --profile preview
```

**What happens next:**

1. **EAS will ask some questions** (first time only):
   ```
   ? Would you like to automatically create an EAS project for @your-username/chandana-enterprise?
   → Press 'Y' (Yes)
   ```

2. **Build configuration**:
   ```
   ? Generate a new Android Keystore?
   → Press 'Y' (Yes) - This is needed for signing your APK
   ```

3. **Build starts**:
   ```
   ✔ Build started
   🔗 Build details: https://expo.dev/accounts/...
   ```

4. **Wait for build** (10-15 minutes):
   - You'll see progress updates in terminal
   - Or visit the URL to see progress in browser

5. **Build completes**:
   ```
   ✔ Build finished
   📦 APK: https://expo.dev/artifacts/...apk
   ```

---

## Step 3: Download APK

When build finishes:

1. **Copy the APK URL** from terminal
2. **Download** the APK file
3. **Transfer to phone** (via USB, email, or cloud)
4. **Install** the APK

---

## Step 4: Install on Phone

1. Enable "Unknown Sources" in phone settings
2. Tap the APK file
3. Click "Install"
4. Open "Chandana Enterprise" app
5. Login with test credentials

**Test Credentials:**
- UserID: `TESTDATA`
- Password: `test123`

---

## Troubleshooting

### Issue: "Not logged in"
```bash
npx eas-cli logout
npx eas-cli login
```

### Issue: "Project not found"
```bash
npx eas-cli build:configure
```

### Issue: "Build failed"
Check build logs:
```bash
npx eas-cli build:list
npx eas-cli build:view [BUILD_ID]
```

### Issue: "Invalid credentials"
- Reset password at: https://expo.dev/forgot-password
- Try login again

---

## Build Status Commands

```bash
# Check login status
npx eas-cli whoami

# List all builds
npx eas-cli build:list

# View specific build
npx eas-cli build:view [BUILD_ID]

# Cancel build
npx eas-cli build:cancel [BUILD_ID]
```

---

## Alternative: Use Expo Website

You can also start builds from Expo website:

1. Go to: https://expo.dev
2. Login with your account
3. Click "Projects"
4. Select your project
5. Go to "Builds" section
6. Click "Create a build"

---

## Important Notes

- **First build** takes 15-20 minutes
- **Subsequent builds** are faster (10 minutes)
- **Free account** allows unlimited builds
- **APK size** will be around 50-70 MB
- **APK expires** after 30 days (you can rebuild anytime)

---

## After Installation

1. **Test all features:**
   - Login (UserID & OTP)
   - Dashboard view
   - Application list
   - QR scanning
   - Status updates

2. **Check developer credit:**
   - Login screen bottom
   - Dashboard footer

3. **Verify backend connection:**
   - App should connect to your live server
   - Or use test backend

---

## Production Build (Later)

When ready for production:

```bash
npx eas-cli build --platform android --profile production
```

This creates a signed APK/AAB ready for:
- Google Play Store
- Direct distribution
- Enterprise deployment

---

## Need Help?

**Common Commands:**
```bash
# View help
npx eas-cli --help
npx eas-cli build --help

# Project info
npx eas-cli project:info

# Account info
npx eas-cli account:view
```

**Documentation:**
- EAS Build: https://docs.expo.dev/build/introduction/
- Expo Account: https://expo.dev/accounts

---

**Your App Details:**
- Name: Chandana Enterprise
- Package: com.chandanaenterprise.dataentry
- Version: 1.0.0
- Platform: Android APK

---

Happy Building! 🚀
