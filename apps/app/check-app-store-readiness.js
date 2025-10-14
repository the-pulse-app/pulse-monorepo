#!/usr/bin/env node

/**
 * App Store Readiness Checker
 * Run this script to verify your app is ready for App Store submission
 *
 * Usage: node check-app-store-readiness.js
 */

const fs = require('fs');
const path = require('path');

const REQUIRED_ICON_SIZE = 1024;
const EMOJI_CHECK = '✅';
const EMOJI_CROSS = '❌';
const EMOJI_WARNING = '⚠️';

console.log('\n🚀 Pulse App Store Readiness Check\n');
console.log('='.repeat(60) + '\n');

let allChecksPass = true;
const warnings = [];
const errors = [];

// Check 1: app.json configuration
console.log('📱 Checking app.json configuration...');
try {
  const appJsonPath = path.join(__dirname, 'app.json');
  const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));
  const expo = appJson.expo;

  // Check app name
  if (expo.name && expo.name !== 'main' && expo.name.length > 0) {
    console.log(`${EMOJI_CHECK} App name: "${expo.name}"`);
  } else {
    console.log(
      `${EMOJI_CROSS} App name needs to be set (currently: "${expo.name}")`,
    );
    errors.push('Update app name in app.json');
    allChecksPass = false;
  }

  // Check version
  if (expo.version) {
    console.log(`${EMOJI_CHECK} Version: ${expo.version}`);
  } else {
    console.log(`${EMOJI_CROSS} Version not set`);
    errors.push('Set version in app.json');
    allChecksPass = false;
  }

  // Check bundle identifier
  if (expo.ios?.bundleIdentifier) {
    console.log(`${EMOJI_CHECK} Bundle ID: ${expo.ios.bundleIdentifier}`);
    if (expo.ios.bundleIdentifier === 'com.example.app') {
      console.log(
        `${EMOJI_WARNING} Using example bundle ID - change this to your own`,
      );
      warnings.push('Update bundle identifier to your own');
    }
  } else {
    console.log(`${EMOJI_CROSS} Bundle identifier not set`);
    errors.push('Set iOS bundle identifier');
    allChecksPass = false;
  }

  // Check description
  if (expo.description && expo.description.length > 20) {
    console.log(
      `${EMOJI_CHECK} Description set (${expo.description.length} chars)`,
    );
  } else {
    console.log(`${EMOJI_WARNING} App description is short or missing`);
    warnings.push('Add a detailed app description');
  }

  // Check permissions
  const infoPlist = expo.ios?.infoPlist || {};
  const requiredPermissions = [
    'NSPhotoLibraryUsageDescription',
    'NSCameraUsageDescription',
    'NSLocationWhenInUseUsageDescription',
  ];

  requiredPermissions.forEach((perm) => {
    if (infoPlist[perm]) {
      console.log(
        `${EMOJI_CHECK} ${perm.replace('NS', '').replace('Description', '')} permission set`,
      );
    } else {
      console.log(`${EMOJI_WARNING} ${perm} not set`);
      warnings.push(`Add ${perm} to infoPlist`);
    }
  });

  // Check EAS project ID
  if (expo.extra?.eas?.projectId) {
    console.log(`${EMOJI_CHECK} EAS Project ID configured`);
  } else {
    console.log(`${EMOJI_CROSS} EAS Project ID not configured`);
    errors.push('Run "eas init" to configure EAS');
    allChecksPass = false;
  }
} catch (error) {
  console.log(`${EMOJI_CROSS} Error reading app.json: ${error.message}`);
  errors.push('Fix app.json syntax error');
  allChecksPass = false;
}

console.log('');

// Check 2: EAS configuration
console.log('⚙️  Checking EAS configuration...');
try {
  const easJsonPath = path.join(__dirname, '../../eas.json');
  const easJson = JSON.parse(fs.readFileSync(easJsonPath, 'utf8'));

  // Check production build config
  if (easJson.build?.production) {
    console.log(`${EMOJI_CHECK} Production build profile exists`);

    if (easJson.build.production.ios) {
      console.log(`${EMOJI_CHECK} iOS production config exists`);
    } else {
      console.log(`${EMOJI_WARNING} iOS production config not specified`);
      warnings.push('Add iOS config to production build profile');
    }
  } else {
    console.log(`${EMOJI_CROSS} Production build profile not configured`);
    errors.push('Configure production build profile in eas.json');
    allChecksPass = false;
  }

  // Check submit config
  if (easJson.submit?.production?.ios) {
    const iosSubmit = easJson.submit.production.ios;

    if (iosSubmit.appleId && !iosSubmit.appleId.includes('example')) {
      console.log(`${EMOJI_CHECK} Apple ID configured`);
    } else {
      console.log(
        `${EMOJI_WARNING} Apple ID needs to be set for automated submission`,
      );
      warnings.push('Update appleId in eas.json submit config');
    }

    if (iosSubmit.ascAppId && !iosSubmit.ascAppId.includes('your')) {
      console.log(`${EMOJI_CHECK} App Store Connect App ID configured`);
    } else {
      console.log(`${EMOJI_WARNING} App Store Connect App ID needs to be set`);
      warnings.push('Update ascAppId in eas.json (get from App Store Connect)');
    }

    if (iosSubmit.appleTeamId && !iosSubmit.appleTeamId.includes('your')) {
      console.log(`${EMOJI_CHECK} Apple Team ID configured`);
    } else {
      console.log(`${EMOJI_WARNING} Apple Team ID needs to be set`);
      warnings.push(
        'Update appleTeamId in eas.json (get from developer.apple.com)',
      );
    }
  } else {
    console.log(
      `${EMOJI_WARNING} iOS submit config not configured (can submit manually)`,
    );
    warnings.push('Configure iOS submit settings for automated submission');
  }
} catch (error) {
  console.log(`${EMOJI_CROSS} Error reading eas.json: ${error.message}`);
  errors.push('Fix eas.json or create it');
  allChecksPass = false;
}

console.log('');

// Check 3: Assets
console.log('🎨 Checking required assets...');

// Check app icon
const iconPath = path.join(__dirname, 'assets/icon.png');
if (fs.existsSync(iconPath)) {
  console.log(`${EMOJI_CHECK} App icon exists at assets/icon.png`);

  // Note: Would need an image library to check dimensions
  console.log(
    `${EMOJI_WARNING} Manually verify icon is 1024x1024px PNG with no transparency`,
  );
  warnings.push('Verify icon is 1024x1024px PNG without transparency');
} else {
  console.log(`${EMOJI_CROSS} App icon not found at assets/icon.png`);
  errors.push('Create app icon (1024x1024px PNG)');
  allChecksPass = false;
}

// Check splash screen
const splashPath = path.join(__dirname, 'assets/images/splash-icon.png');
if (fs.existsSync(splashPath)) {
  console.log(`${EMOJI_CHECK} Splash icon exists`);
} else {
  console.log(`${EMOJI_WARNING} Splash icon not found`);
  warnings.push('Consider adding a splash screen');
}

console.log('');

// Check 4: Package.json
console.log('📦 Checking package.json...');
try {
  const pkgPath = path.join(__dirname, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));

  if (pkg.name) {
    console.log(`${EMOJI_CHECK} Package name: ${pkg.name}`);
  }

  if (pkg.version) {
    console.log(`${EMOJI_CHECK} Package version: ${pkg.version}`);
  }

  // Check for required dependencies
  const requiredDeps = ['expo', 'expo-router', 'react', 'react-native'];
  const missingDeps = requiredDeps.filter((dep) => !pkg.dependencies?.[dep]);

  if (missingDeps.length === 0) {
    console.log(`${EMOJI_CHECK} All core dependencies present`);
  } else {
    console.log(
      `${EMOJI_CROSS} Missing dependencies: ${missingDeps.join(', ')}`,
    );
    errors.push('Install missing dependencies');
    allChecksPass = false;
  }
} catch (error) {
  console.log(`${EMOJI_CROSS} Error reading package.json: ${error.message}`);
  allChecksPass = false;
}

console.log('');

// Check 5: Privacy Policy
console.log('📄 Checking documentation...');
const privacyPolicyPath = path.join(__dirname, 'PRIVACY_POLICY.md');
if (fs.existsSync(privacyPolicyPath)) {
  console.log(`${EMOJI_CHECK} Privacy policy template exists`);
  console.log(
    `${EMOJI_WARNING} Remember to customize and host it at a public URL`,
  );
  warnings.push('Customize privacy policy and host at public URL');
} else {
  console.log(`${EMOJI_CROSS} Privacy policy template not found`);
  errors.push('Create privacy policy (REQUIRED for App Store)');
  allChecksPass = false;
}

const guidePath = path.join(__dirname, 'APP_STORE_SUBMISSION_GUIDE.md');
if (fs.existsSync(guidePath)) {
  console.log(`${EMOJI_CHECK} Submission guide available`);
} else {
  console.log(
    `${EMOJI_WARNING} Submission guide not found (helpful but not required)`,
  );
}

console.log('');

// Summary
console.log('='.repeat(60));
console.log('\n📊 SUMMARY\n');

if (errors.length > 0) {
  console.log(`${EMOJI_CROSS} Critical Issues (${errors.length}):`);
  errors.forEach((error, i) => console.log(`   ${i + 1}. ${error}`));
  console.log('');
}

if (warnings.length > 0) {
  console.log(`${EMOJI_WARNING} Warnings (${warnings.length}):`);
  warnings.forEach((warning, i) => console.log(`   ${i + 1}. ${warning}`));
  console.log('');
}

if (allChecksPass && errors.length === 0) {
  console.log(`${EMOJI_CHECK} All critical checks passed!\n`);
  console.log('Next steps:');
  console.log('1. Address any warnings above');
  console.log('2. Create App Store Connect listing');
  console.log('3. Prepare screenshots (see APP_STORE_SUBMISSION_GUIDE.md)');
  console.log('4. Run: eas build --platform ios --profile production');
  console.log('5. Submit to App Store\n');
} else {
  console.log(
    `${EMOJI_CROSS} Please fix the critical issues above before submitting.\n`,
  );
  process.exit(1);
}

console.log('For detailed instructions, see: APP_STORE_SUBMISSION_GUIDE.md\n');
