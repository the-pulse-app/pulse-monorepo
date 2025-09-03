import React from 'react';
import { ThemeProvider } from './design-system';
import { MainApp } from './components';

export default function App() {
  return (
    <ThemeProvider>
      <MainApp />
    </ThemeProvider>
  );
}
