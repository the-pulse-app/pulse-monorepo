import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { configuration } from './configuration';

export interface AuthRedirectConfig {
  passwordRecovery: string;
  emailVerification: string;
}

const getWebUrl = () => configuration().webUrl;
const getDevUrl = () => configuration().devUrl;
const getDeepLinkScheme = () => Constants.expoConfig?.scheme || 'pulse';

export function getAuthRedirectUrls(): AuthRedirectConfig {
  if (__DEV__) {
    const devUrl = getDevUrl();
    return {
      passwordRecovery: `${devUrl}/password-recovery`,
      emailVerification: `${devUrl}/email-verification`,
    };
  }

  if (Platform.OS === 'web') {
    const webUrl = getWebUrl();
    return {
      passwordRecovery: `${webUrl}/password-recovery`,
      emailVerification: `${webUrl}/email-verification`,
    };
  }

  const scheme = getDeepLinkScheme();
  return {
    passwordRecovery: `${scheme}://password-recovery`,
    emailVerification: `${scheme}://email-verification`,
  };
}

export function getBaseUrl(): string {
  if (__DEV__) {
    const devUrl = getDevUrl();
    return Platform.OS === 'web'
      ? window?.location?.origin || devUrl
      : devUrl;
  }

  if (Platform.OS === 'web') {
    return getWebUrl();
  }

  const scheme = getDeepLinkScheme();
  return `${scheme}://`;
}
