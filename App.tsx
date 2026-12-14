/**
 * @format
 */

import { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { initLanguage } from './src/i18n';
import RootNavigator from './src/navigation/RootNavigator';

function App() {
  const [languageReady, setLanguageReady] = useState(false);

  useEffect(() => {
    initLanguage().finally(() => setLanguageReady(true));
  }, []);

  return (
    <SafeAreaProvider>
      {languageReady && (
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      )}
    </SafeAreaProvider>
  );
}

export default App;
