import { useEffect, useState, useCallback } from 'react';
import { http } from '@pulse/api-client';
import ServiceDownPage from '@/pages/ServiceDown';

export function StatusBanner({ children }: { children: React.ReactNode }) {
  const [isDown, setIsDown] = useState(false);

  const checkHealth = useCallback(async () => {
    try {
      const response = await http.get('/health', { timeout: 5000 });
      if (response.data?.status === 'ok') {
        setIsDown(false);
      } else {
        setIsDown(true);
      }
    } catch {
      setIsDown(true);
    }
  }, []);

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 60_000);
    return () => clearInterval(interval);
  }, [checkHealth]);

  if (isDown) {
    return <ServiceDownPage onRetry={checkHealth} />;
  }

  return <>{children}</>;
}
