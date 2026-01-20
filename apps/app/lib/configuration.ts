export function configuration() {
  return {
    apiUrl: process.env.EXPO_PUBLIC_API_URL || 'https://pulse-monorepo-567909891624.us-central1.run.app', //|| process.env.EXPO_PUBLIC_API_URL ,
    webUrl: process.env.EXPO_PUBLIC_WEB_URL || 'https://app.thepulseapp.com.ar',
    devUrl: process.env.EXPO_PUBLIC_DEV_URL || 'http://localhost:8081',
  };
}
