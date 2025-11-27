import * as Updates from 'expo-updates';
import { useEffect } from 'react';

export const useExpoUpdates = (onNewUpdate: (reload: () => void) => void) => {
  const { currentlyRunning, isUpdatePending } = Updates.useUpdates();

  const applyPendingExpoUpdate = () => {
    if (isUpdatePending) {
      Updates.reloadAsync();
    }
  };

  useEffect(() => {
    if (isUpdatePending) {
      onNewUpdate(() =>
        Updates.reloadAsync({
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
        }),
      );
    }
  }, [isUpdatePending, onNewUpdate]);

  return {
    currentlyRunning,
    isUpdatePending,
    applyPendingExpoUpdate,
  };
};
