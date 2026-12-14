/**
 * @format
 */

import { useEffect, useState } from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { initLanguage } from './src/i18n';
import HomeScreen from './src/screens/HomeScreen';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [languageReady, setLanguageReady] = useState(false);

  useEffect(() => {
    initLanguage().finally(() => setLanguageReady(true));
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      {languageReady && <HomeScreen />}
    </SafeAreaProvider>
  );
}

export default App;
