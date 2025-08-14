import React from "react";
import { LandingPage } from "./pages";
import { ThemeProvider } from "./design-system";

export default function App() {
  return (
    <ThemeProvider>
      <LandingPage />
    </ThemeProvider>
  );
}
