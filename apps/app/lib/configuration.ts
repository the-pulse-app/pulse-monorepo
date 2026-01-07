export function configuration() {
  return {
    apiUrl: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000',
    webUrl: process.env.EXPO_PUBLIC_WEB_URL || 'https://app.thepulseapp.com.ar',
    devUrl: process.env.EXPO_PUBLIC_DEV_URL || 'http://localhost:8081',
  };
}
