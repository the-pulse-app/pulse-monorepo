import React, { createContext, useContext, useState, useCallback } from 'react';
import Snackbar, { SnackbarProps } from './Snackbar';

interface SnackbarContextType {
  showSnackbar: (config: Omit<SnackbarProps, 'visible' | 'onDismiss'>) => void;
  hideSnackbar: () => void;
  showSuccess: (message: string, options?: Partial<SnackbarProps>) => void;
  showError: (message: string, options?: Partial<SnackbarProps>) => void;
  showWarning: (message: string, options?: Partial<SnackbarProps>) => void;
  showInfo: (message: string, options?: Partial<SnackbarProps>) => void;
}

const SnackbarContext = createContext<SnackbarContextType | undefined>(
  undefined,
);

export const useSnackbar = () => {
  const context = useContext(SnackbarContext);
  if (!context) {
    throw new Error(
      '`useSnackbar` tiene que usarse dentro de un `SnackbarProvider`',
    );
  }
  return context;
};

interface SnackbarProviderProps {
  children: React.ReactNode;
}

export const SnackbarProvider: React.FC<SnackbarProviderProps> = ({
  children,
}) => {
  const [snackbarConfig, setSnackbarConfig] = useState<
    (Omit<SnackbarProps, 'visible' | 'onDismiss'> & { visible: boolean }) | null
  >(null);

  const showSnackbar = useCallback(
    (config: Omit<SnackbarProps, 'visible' | 'onDismiss'>) => {
      setSnackbarConfig({ ...config, visible: true });
    },
    [],
  );

  const hideSnackbar = useCallback(() => {
    setSnackbarConfig((prev) => (prev ? { ...prev, visible: false } : null));
  }, []);

  const showSuccess = useCallback(
    (message: string, options?: Partial<SnackbarProps>) => {
      showSnackbar({
        message,
        type: 'success',
        duration: 3000,
        ...options,
      });
    },
    [showSnackbar],
  );

  const showError = useCallback(
    (message: string, options?: Partial<SnackbarProps>) => {
      showSnackbar({
        message,
        type: 'error',
        duration: 5000, // Longer duration for errors
        ...options,
      });
    },
    [showSnackbar],
  );

  const showWarning = useCallback(
    (message: string, options?: Partial<SnackbarProps>) => {
      showSnackbar({
        message,
        type: 'warning',
        duration: 4000,
        ...options,
      });
    },
    [showSnackbar],
  );

  const showInfo = useCallback(
    (message: string, options?: Partial<SnackbarProps>) => {
      showSnackbar({
        message,
        type: 'info',
        duration: 4000,
        ...options,
      });
    },
    [showSnackbar],
  );

  const contextValue: SnackbarContextType = {
    showSnackbar,
    hideSnackbar,
    showSuccess,
    showError,
    showWarning,
    showInfo,
  };

  return (
    <SnackbarContext.Provider value={contextValue}>
      {children}
      {snackbarConfig && (
        <Snackbar {...snackbarConfig} onDismiss={hideSnackbar} />
      )}
    </SnackbarContext.Provider>
  );
};
