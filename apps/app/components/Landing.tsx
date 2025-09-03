import React from 'react';
import { View } from 'react-native';
import { usePlatform } from '../utils';
import { WebLanding, MobileLanding } from './layout';

interface LandingProps {
  onEmpezar?: () => void;
  onExplorar?: () => void;
}

export default function Landing({
  onEmpezar,
  onExplorar,
}: LandingProps) {
  const { isWeb } = usePlatform();

  return (
    <View style={{ flex: 1 }}>
      {isWeb ? (
        <WebLanding />
      ) : (
        <MobileLanding
          onEmpezar={onEmpezar || (() => {})}
          onExplorar={onExplorar || (() => {})}
        />
      )}
    </View>
  );
}
