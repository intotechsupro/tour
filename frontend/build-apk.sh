#!/bin/bash

# Chandana Enterprise APK Build Script
# This script will guide you through building an APK

echo "================================================"
echo "   📱 Chandana Enterprise - APK Builder"
echo "================================================"
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from /app/frontend directory"
    exit 1
fi

echo "✅ Configuration verified!"
echo ""
echo "📋 Build Details:"
echo "   App Name: Chandana Enterprise"
echo "   Package: com.chandanaenterprise.dataentry"
echo "   Version: 1.0.0"
echo "   Platform: Android"
echo ""

# Check if logged in
echo "🔍 Checking EAS login status..."
if npx eas-cli whoami > /dev/null 2>&1; then
    LOGGED_IN_USER=$(npx eas-cli whoami 2>&1)
    echo "✅ Already logged in as: $LOGGED_IN_USER"
else
    echo "⚠️  Not logged in to EAS"
    echo ""
    echo "📝 You need an Expo account to build APK"
    echo ""
    echo "Options:"
    echo "1. If you have an account, I'll help you login"
    echo "2. If not, create one at: https://expo.dev/signup"
    echo ""
    read -p "Do you have an Expo account? (y/n): " HAS_ACCOUNT
    
    if [ "$HAS_ACCOUNT" = "y" ] || [ "$HAS_ACCOUNT" = "Y" ]; then
        echo ""
        echo "🔐 Please login with your Expo credentials..."
        npx eas-cli login
        
        if [ $? -eq 0 ]; then
            echo "✅ Login successful!"
        else
            echo "❌ Login failed. Please try again."
            exit 1
        fi
    else
        echo ""
        echo "📝 Please:"
        echo "1. Go to: https://expo.dev/signup"
        echo "2. Create a free account"
        echo "3. Run this script again"
        exit 0
    fi
fi

echo ""
echo "================================================"
echo "   🚀 Starting APK Build"
echo "================================================"
echo ""
echo "Build Profile: Preview (APK for testing)"
echo "Estimated Time: 10-15 minutes"
echo ""
echo "The build will run on Expo servers."
echo "You'll get a download link when it's done!"
echo ""

read -p "Ready to start build? (y/n): " START_BUILD

if [ "$START_BUILD" = "y" ] || [ "$START_BUILD" = "Y" ]; then
    echo ""
    echo "🔨 Starting build..."
    echo ""
    
    # Start the build
    npx eas-cli build --platform android --profile preview
    
    if [ $? -eq 0 ]; then
        echo ""
        echo "================================================"
        echo "   ✅ BUILD SUCCESSFUL!"
        echo "================================================"
        echo ""
        echo "📥 Your APK is ready to download!"
        echo ""
        echo "Next steps:"
        echo "1. Download the APK from the link above"
        echo "2. Transfer to your Android phone"
        echo "3. Install the APK"
        echo "4. Open and test the app!"
        echo ""
        echo "Test Credentials:"
        echo "   UserID: TESTDATA"
        echo "   Password: test123"
        echo ""
    else
        echo ""
        echo "❌ Build failed!"
        echo ""
        echo "Common solutions:"
        echo "1. Check your internet connection"
        echo "2. Verify you're logged in: npx eas-cli whoami"
        echo "3. Check build status: npx eas-cli build:list"
        echo ""
    fi
else
    echo ""
    echo "Build cancelled. Run this script again when ready!"
fi

echo ""
echo "================================================"
echo "Need help? Check /app/QUICK_APK_BUILD.md"
echo "================================================"
