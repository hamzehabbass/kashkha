# KASHKHA Mobile App Setup Guide

This guide will help you convert your KASHKHA website into native iOS and Android apps for the App Store and Google Play Store.

## Prerequisites

### Required Accounts
1. **Apple Developer Account** ($99/year)
   - Sign up at: https://developer.apple.com
   - Your developer name will appear in the App Store
   
2. **Google Play Console Account** ($25 one-time fee)
   - Sign up at: https://play.google.com/console
   - Your developer name will appear in the Play Store

### Required Software
1. **Node.js** (v16 or later)
2. **Android Studio** (for Android builds)
3. **Xcode** (for iOS builds - Mac only)

---

## Step 1: Install Dependencies

Open PowerShell in your project folder and run:

```powershell
npm init -y
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npm install @capacitor/splash-screen @capacitor/status-bar
```

---

## Step 2: Initialize Capacitor

```powershell
npx cap init
```

When prompted:
- **App name**: KASHKHA
- **App ID**: com.kashkha.store (or your preferred reverse domain)
- **Web directory**: . (current directory)

---

## Step 3: Add Platforms

### Add Android Platform
```powershell
npx cap add android
```

### Add iOS Platform (Mac only)
```powershell
npx cap add ios
```

---

## Step 4: Configure App Information

### Android Configuration

Edit `android/app/src/main/AndroidManifest.xml`:

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.kashkha.store">
    
    <application
        android:label="KASHKHA"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher_round">
        <!-- ... -->
    </application>
</manifest>
```

Edit `android/app/build.gradle`:

```gradle
android {
    defaultConfig {
        applicationId "com.kashkha.store"
        versionCode 1
        versionName "1.0.0"
    }
}
```

### iOS Configuration (Mac only)

Edit `ios/App/App/Info.plist`:

```xml
<key>CFBundleName</key>
<string>KASHKHA</string>
<key>CFBundleDisplayName</key>
<string>KASHKHA</string>
<key>CFBundleIdentifier</key>
<string>com.kashkha.store</string>
<key>CFBundleVersion</key>
<string>1.0.0</string>
```

---

## Step 5: Set Developer/Publisher Name

### For Google Play Store

1. Go to **Google Play Console** → **Settings** → **Developer account**
2. Set your **Developer name** (this appears publicly)
3. Options:
   - Personal name: "Your Name"
   - Business name: "KASHKHA LLC" or "Your Company Name"
4. This name will appear as "Offered by: [Your Developer Name]"

### For Apple App Store

1. Go to **App Store Connect** → **Account Settings**
2. Set your **Public Developer Name**
3. This appears as "Developer: [Your Name]" on the App Store
4. Can't be changed after first app approval (choose carefully!)

---

## Step 6: Create App Icons

You need app icons in various sizes. Use your logo (`images/logo.jpeg`).

### Required Sizes:

**Android:**
- 48×48 (mdpi)
- 72×72 (hdpi)
- 96×96 (xhdpi)
- 144×144 (xxhdpi)
- 192×192 (xxxhdpi)
- 512×512 (Play Store listing)

**iOS:**
- 180×180 (iPhone)
- 167×167 (iPad Pro)
- 152×152 (iPad)
- 120×120 (iPhone)
- 87×87 (iPhone)
- 80×80 (iPad)
- 76×76 (iPad)
- 60×60 (iPhone)
- 58×58 (iPhone)
- 40×40 (iPad)
- 29×29 (iPhone/iPad)
- 20×20 (iPhone/iPad)
- 1024×1024 (App Store)

**Tool to generate all sizes:**
- Use https://appicon.co or https://makeappicon.com
- Upload your logo and download all sizes

Place icons:
- Android: `android/app/src/main/res/mipmap-*/ic_launcher.png`
- iOS: `ios/App/App/Assets.xcassets/AppIcon.appiconset/`

---

## Step 7: Build the Apps

### Sync your web code to native projects:
```powershell
npx cap sync
```

### Build Android App

1. Open Android Studio:
   ```powershell
   npx cap open android
   ```

2. In Android Studio:
   - Go to **Build** → **Generate Signed Bundle / APK**
   - Choose **Android App Bundle (AAB)** for Play Store
   - Create a keystore (save this securely!)
   - Build and sign your app

3. The AAB file will be in: `android/app/release/app-release.aab`

### Build iOS App (Mac only)

1. Open Xcode:
   ```powershell
   npx cap open ios
   ```

2. In Xcode:
   - Select your development team (Apple Developer Account)
   - Set the bundle identifier: `com.kashkha.store`
   - Go to **Product** → **Archive**
   - Use the Organizer to upload to App Store Connect

---

## Step 8: Prepare Store Listings

### Google Play Store Listing Requirements

1. **App Name**: KASHKHA
2. **Short Description**: (80 chars) "Premium Hijabs, Abayas & Accessories"
3. **Full Description**: (4000 chars max)
   ```
   KASHKHA - Your destination for elegant modest fashion
   
   Browse our collection of:
   ✓ Premium Hijabs in various fabrics
   ✓ Elegant Abayas for every occasion
   ✓ Fashion Accessories
   
   Features:
   • Easy browsing and search
   • Multiple payment options
   • Secure checkout
   • Order tracking
   • Wishlist and favorites
   
   Shop the latest trends in modest fashion with KASHKHA.
   ```
4. **Screenshots**: 2-8 screenshots (1080x1920 for phone)
5. **Feature Graphic**: 1024x500 banner
6. **Category**: Shopping
7. **Content Rating**: Complete questionnaire
8. **Privacy Policy URL**: (required - create one)

### Apple App Store Listing Requirements

1. **App Name**: KASHKHA
2. **Subtitle**: "Hijabs, Abayas & Accessories"
3. **Description**: (4000 chars max) - same as above
4. **Keywords**: "hijab,abaya,modest fashion,islamic clothing"
5. **Screenshots**: 
   - iPhone: 1242x2688, 1284x2778
   - iPad: 2048x2732
6. **Category**: Shopping
7. **Age Rating**: 4+
8. **Privacy Policy URL**: (required)

---

## Step 9: Upload to Stores

### Upload to Google Play Store

1. Go to **Google Play Console**
2. Create a new app
3. Fill in all required information
4. Upload your AAB file to **Production** or **Internal Testing**
5. Set pricing (Free)
6. Submit for review (usually 1-3 days)

### Upload to Apple App Store

1. Go to **App Store Connect**
2. Create a new app
3. Fill in all metadata
4. Upload build from Xcode Organizer or Transporter app
5. Submit for review (usually 1-2 days)

---

## Step 10: Configure Developer Information

### Package.json Setup

The package.json should include:

```json
{
  "name": "kashkha",
  "version": "1.0.0",
  "description": "KASHKHA - Hijabs, Abayas & Accessories",
  "author": "Your Developer Name or Company",
  "license": "UNLICENSED",
  "private": true
}
```

### Set Developer Name in Store Listings

**Google Play:**
1. Developer name is set at account level
2. Go to **Play Console** → **Settings** → **Account details**
3. Update "Public developer name"

**Apple App Store:**
1. Developer name is from your Apple Developer Account
2. Shows as "Seller: [Your Name/Company]"
3. Set in **App Store Connect** → Account Settings

---

## Important Notes

### Privacy Policy
Both stores **require** a privacy policy URL. Create one covering:
- Data collection (email, orders, Firebase data)
- Firebase Analytics usage
- Payment processing
- Third-party services

### Testing Before Release

1. **Internal Testing** (recommended):
   - Google Play: Use Internal Testing track
   - Apple: Use TestFlight
   
2. Test all features:
   - Authentication
   - Product browsing
   - Search
   - Cart and checkout
   - Firebase connectivity
   - Image loading

### Updating the App

After publishing, to update:

```powershell
# Make your changes to the website
# Then sync and rebuild

npx cap sync
npx cap copy

# Rebuild in Android Studio / Xcode
# Increment version numbers
# Upload new build to stores
```

---

## Common Issues & Solutions

### Issue: "cleartext traffic not permitted" (Android)
**Solution**: Add to `AndroidManifest.xml`:
```xml
<application android:usesCleartextTraffic="true">
```

### Issue: Firebase not working in app
**Solution**: Add Firebase config for mobile apps in Firebase Console

### Issue: Images not loading
**Solution**: Ensure all image URLs are absolute (https://)

---

## Developer Name Display Examples

**Google Play Store will show:**
```
KASHKHA
Offered by: [Your Developer Name]
```

**Apple App Store will show:**
```
KASHKHA
Developer: [Your Apple Developer Name]
```

Choose your developer name carefully:
- Can be your personal name
- Can be your business/company name
- Should be professional and trustworthy
- Apple: Hard to change after first app
- Google: Can be changed in settings

---

## Costs Summary

1. **Apple Developer Program**: $99/year
2. **Google Play Developer**: $25 one-time
3. **Firebase Hosting**: Already using (free tier or current plan)
4. **Optional**: Hiring someone to build apps: $500-$2000

---

## Need Help?

If you prefer not to do this yourself, you can:
1. Hire a mobile developer on Fiverr/Upwork ($500-$1500)
2. Use a service like AppMySite or GoodBarber (monthly fee)
3. Follow this guide step-by-step (takes 2-3 days)

**Recommendation**: Start with Android (easier) then move to iOS.

Good luck with your app launch! 🚀
