import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { configuration } from './configuration';

export interface AuthRedirectConfig {
  passwordRecovery: string;
  emailVerification: string;
  oauthCallback: string;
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
      oauthCallback: `${devUrl}/auth-callback`,
    };
  }

  if (Platform.OS === 'web') {
    const webUrl = getWebUrl();
    return {
      passwordRecovery: `${webUrl}/password-recovery`,
      emailVerification: `${webUrl}/email-verification`,
      oauthCallback: `${webUrl}/auth-callback`,
    };
  }

  const scheme = getDeepLinkScheme();
  return {
    passwordRecovery: `${scheme}://password-recovery`,
    emailVerification: `${scheme}://email-verification`,
    oauthCallback: `${scheme}://auth-callback`,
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
