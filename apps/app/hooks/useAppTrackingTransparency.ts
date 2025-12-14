import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as TrackingTransparency from 'expo-tracking-transparency';

export function useAppTrackingTransparency() {
  const [trackingStatus, setTrackingStatus] = useState<string | null>(null);
  const [hasRequestedPermission, setHasRequestedPermission] = useState(false);

  const requestTrackingPermission = async () => {
    if (Platform.OS !== 'ios' || hasRequestedPermission) {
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
      if (Platform.OS !== 'ios') {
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