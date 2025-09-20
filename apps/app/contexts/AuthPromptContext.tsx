import React, { createContext, useContext, useState } from 'react';
import AuthPromptSheet from '../components/auth/AuthPromptSheet';

interface AuthPromptContextType {
  showAuthPrompt: () => void;
  hideAuthPrompt: () => void;
  isVisible: boolean;
}

const AuthPromptContext = createContext<AuthPromptContextType | undefined>(
  undefined,
);

export function AuthPromptProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isVisible, setIsVisible] = useState(false);

  const showAuthPrompt = () => {
    setIsVisible(true);
  };

  const hideAuthPrompt = () => {
    setIsVisible(false);
  };

  const value = {
    showAuthPrompt,
    hideAuthPrompt,
    isVisible,
  };

  return (
    <AuthPromptContext.Provider value={value}>
      {children}
      <AuthPromptSheet visible={isVisible} onClose={hideAuthPrompt} />
    </AuthPromptContext.Provider>
  );
}

export function useAuthPrompt() {
  const context = useContext(AuthPromptContext);
  if (context === undefined) {
    throw new Error('useAuthPrompt must be used within an AuthPromptProvider');
  }
  return context;
}
