# Pulse App




## Building for Production

### iOS Build with EAS

Before running an iOS build, you need to temporarily remove the `packageManager` field from the root `package.json`:

1. Remove this line from `/Users/santiagodiaz/coding/pulse/package.json`:
   ```json
   "packageManager": "npm@10.9.0",
   ```

2. Run the build:
   ```bash
   eas build --platform ios --profile production
   ```

3. After the build completes, restore the `packageManager` field for development.

**Why?** EAS Build incorrectly detects the npm workspace as a yarn workspace when the `packageManager` field is present, causing build failures.

## OTA Updates

The app includes automatic over-the-air update functionality:

- Updates are checked on app launch
- Users receive a notification when updates are available
- Updates apply with a custom splash screen animation

To publish an update:
```bash
eas update --branch=production --message="Your update description"
```