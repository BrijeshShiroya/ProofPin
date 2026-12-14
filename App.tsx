/**
 * @format
 */

import { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { setConfiguration } from 'react-native-nitro-geolocation';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { initLanguage } from './src/i18n';
import RootNavigator from './src/navigation/RootNavigator';
import { loadCameraSettings } from './src/settings/cameraSettings';

setConfiguration({ authorizationLevel: 'whenInUse', locationProvider: 'auto' });

function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    Promise.all([initLanguage(), loadCameraSettings()]).finally(() =>
      setReady(true),
    );
  }, []);

  return (
    <SafeAreaProvider>
      {ready && (
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      )}
    </SafeAreaProvider>
  );
}

export default App;
