# 🚀 App Store Quick Start Guide

## Prerequisites Checklist

- [ ] Apple Developer Account ($99/year) → [developer.apple.com](https://developer.apple.com/programs/)
- [ ] EAS CLI installed: `npm install -g eas-cli`
- [ ] Privacy Policy URL (public and accessible)
- [ ] App screenshots ready
- [ ] App Store Connect account set up

## Step-by-Step Commands

### 1. Check if you're ready

```bash
cd apps/app
npm run check:appstore
```

### 2. Login to EAS (first time only)

```bash
eas login
```

### 3. Configure credentials (first time only)

```bash
eas credentials
```

Choose iOS → Production → Follow prompts

### 4. Build for production

```bash
npm run build:ios:production
# or
eas build --platform ios --profile production
```

⏱️ Takes 20-30 minutes for first build

### 5. Check build status

```bash
eas build:list
```

### 6. Submit to App Store

```bash
npm run submit:ios
# or
eas submit --platform ios --latest
```

### 7. Complete App Store Connect

Go to [appstoreconnect.apple.com](https://appstoreconnect.apple.com)

- Fill in all required fields
- Add screenshots
- Select your build
- Submit for review

## Important Information You'll Need

### Bundle Identifier

`com.pulse.app`

### Apple Developer URLs

- **Developer Portal:** https://developer.apple.com/account
- **App Store Connect:** https://appstoreconnect.apple.com
- **EAS Dashboard:** https://expo.dev

### Where to Find IDs

**Apple Team ID:**

1. Go to developer.apple.com/account
2. Click "Membership"
3. Find "Team ID" (10 characters, like: ABC123DEF4)

**App Store Connect App ID:**

1. Create app in App Store Connect
2. Find it in the app's "App Information" section
3. Looks like: 1234567890

**Update eas.json with these:**

```json
"submit": {
  "production": {
    "ios": {
      "appleId": "your-email@apple.com",
      "ascAppId": "1234567890",
      "appleTeamId": "ABC123DEF4"
    }
  }
}
```

## Required App Store Assets

### App Icon

- **Size:** 1024 x 1024 pixels
- **Format:** PNG
- **No transparency**
- **No rounded corners** (Apple adds them)
- **Location:** `./assets/icon.png`

### Screenshots (Required)

You need screenshots for at least one device size:

**iPhone 6.7" (1290 x 2796)** - iPhone 15 Pro Max, 14 Pro Max

- Recommended: 3-10 screenshots
- Show your best features first

**Tips:**

- Use Simulator or Xcode device frames
- Or run on physical device and screenshot
- Tools: [Figma](https://figma.com), [Canva](https://canva.com), or [Screenshot Studio](https://screenshot.studio)

## App Store Connect Checklist

When you create your app listing, you'll need:

### Basic Information

- [ ] App Name (30 chars max)
- [ ] Subtitle (30 chars max)
- [ ] Privacy Policy URL
- [ ] Category: Health & Fitness

### Version Information

- [ ] App Description (4000 chars max)
- [ ] Keywords (100 chars, comma separated)
- [ ] Screenshots (3-10 per device size)
- [ ] Support URL
- [ ] Marketing URL (optional)

### App Review

- [ ] Contact email & phone
- [ ] Demo account credentials (if app requires login)
- [ ] Notes for reviewer

### Description Template

```
Your fitness and wellness companion. Discover local activities, join community events, and achieve your fitness goals together.

Features:
• Discover fitness activities near you
• Join community events and challenges
• Track your fitness journey
• Connect with like-minded individuals
• Book classes and activities
• Real-time activity updates

Whether you're into running, yoga, cycling, or any other fitness activity, Pulse helps you find your community and stay motivated.
```

### Keywords Template

```
fitness,workout,activities,wellness,gym,exercise,community,sports,health,running,yoga
```

## Common Issues & Solutions

### "No EAS project configured"

```bash
eas init
```

### "Credentials not found"

```bash
eas credentials
```

### "Build failed"

```bash
# Check logs
eas build:list
# Click on the failed build for details
```

### "Can't find build in App Store Connect"

Wait 5-30 minutes for Apple to process it

### App rejected

- Read the rejection message carefully
- Fix the issues
- Rebuild and resubmit (unlimited attempts)

## Timeline Expectations

| Step                   | Time                  |
| ---------------------- | --------------------- |
| Configure EAS          | 10-15 minutes         |
| First build            | 20-30 minutes         |
| Apple processing build | 5-30 minutes          |
| App review             | 24-48 hours (typical) |
| **Total (first time)** | **~2-3 days**         |

## Costs

- **Apple Developer Program:** $99/year (required)
- **EAS Build:** Free tier available, or $29/month for unlimited builds
- **Domain for privacy policy:** $10-15/year (if you don't have one)

## Quick Test Before Submitting

1. ✅ Test all features on physical device
2. ✅ Verify no placeholder or "lorem ipsum" text
3. ✅ Check all images load correctly
4. ✅ Test login/logout flow
5. ✅ Verify app doesn't crash
6. ✅ Test on different screen sizes
7. ✅ Check privacy policy is accessible

## After Approval

### Your app is live! 🎉

**App Store link format:**

```
https://apps.apple.com/app/pulse/idYOUR_APP_ID
```

### Releasing Updates

1. Update version in `app.json`
2. Build: `npm run build:ios:production`
3. Submit: `npm run submit:ios`
4. Update "What's New" in App Store Connect
5. Submit for review

## Getting Help

- **Full guide:** See `APP_STORE_SUBMISSION_GUIDE.md`
- **EAS docs:** https://docs.expo.dev
- **App Store guidelines:** https://developer.apple.com/app-store/review/guidelines/
- **Expo forums:** https://forums.expo.dev

## Pro Tips

1. **Test on real devices** - Simulators don't catch everything
2. **Start review early** - Don't wait until launch day
3. **Read rejection messages carefully** - They tell you exactly what to fix
4. **Keep screenshots simple** - Focus on core features
5. **Respond quickly** - If Apple requests info, respond fast to speed up review
6. **Have a demo account ready** - If your app requires login, provide test credentials

## Emergency Contacts

If you get stuck:

- Check logs: `eas build:list`
- Community: https://forums.expo.dev
- Support: https://expo.dev/support

---

**Remember:** The comprehensive guide is in `APP_STORE_SUBMISSION_GUIDE.md`

Good luck! 🚀
