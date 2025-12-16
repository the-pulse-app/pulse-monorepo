import * as Updates from 'expo-updates';
import { useEffect } from 'react';

export const useExpoUpdates = (onNewUpdate: (reload: () => void) => void) => {
  const { currentlyRunning, isUpdatePending } = Updates.useUpdates();

  const applyPendingExpoUpdate = async () => {
    if (isUpdatePending) {
      try {
        await Updates.reloadAsync();
      } catch (error) {
        // Silent fail - user will see error alert in UI
      }
    }
  };

  useEffect(() => {
    if (isUpdatePending) {
      onNewUpdate(async () => {
        try {
          await Updates.reloadAsync({
            reloadScreenOptions: {
              fade: true,
              imageFullScreen: false,
              imageResizeMode: 'contain',
              backgroundColor: '#000000',
              image: {
                width: 200,
                url: require('@/assets/images/splash-icon.png'),
              },
            },
          });
        } catch (error) {
          // Fallback: try simple reload without options
          try {
            await Updates.reloadAsync();
          } catch (fallbackError) {
            throw fallbackError; // Let the alert handler show the error
          }
        }
      });
    }
  }, [isUpdatePending, onNewUpdate]);

  return {
    currentlyRunning,
    isUpdatePending,
    applyPendingExpoUpdate,
  };
};
