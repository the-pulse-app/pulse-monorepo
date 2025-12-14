import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

let TrackingTransparency: typeof import('expo-tracking-transparency') | null = null;

try {
  TrackingTransparency = require('expo-tracking-transparency');
} catch (error) {
  console.warn('expo-tracking-transparency not available:', error);
}

export function useAppTrackingTransparency() {
  const [trackingStatus, setTrackingStatus] = useState<string | null>(null);
  const [hasRequestedPermission, setHasRequestedPermission] = useState(false);

  const requestTrackingPermission = async () => {
    if (Platform.OS !== 'ios' || hasRequestedPermission || !TrackingTransparency) {
      return;
    }

    try {
      const { status } = await TrackingTransparency.requestTrackingPermissionsAsync();
      setTrackingStatus(status);
      setHasRequestedPermission(true);

      if (status === 'granted') {
        console.log('User granted tracking permission');
      } else {
        console.log('User denied tracking permission');
      }
    } catch (error) {
      console.error('Error requesting tracking permission:', error);
    }
  };

  useEffect(() => {
    const getTrackingStatus = async () => {
      if (Platform.OS !== 'ios' || !TrackingTransparency) {
        return;
      }

      try {
        const { status } = await TrackingTransparency.getTrackingPermissionsAsync();
        setTrackingStatus(status);

        if (status === 'undetermined') {
          await requestTrackingPermission();
        }
      } catch (error) {
        console.error('Error getting tracking status:', error);
      }
    };

    getTrackingStatus();
  }, []);

  return {
    trackingStatus,
    requestTrackingPermission,
    hasRequestedPermission,
  };
}