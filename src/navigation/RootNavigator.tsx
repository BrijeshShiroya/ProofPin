import { createNativeStackNavigator } from '@react-navigation/native-stack';

import CameraScreen from '../screens/camera/CameraScreen';
import LanguageScreen from '../screens/LanguageScreen';
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import PermissionsScreen from '../screens/PermissionsScreen';
import PhotoViewerScreen from '../screens/PhotoViewerScreen';
import SettingsScreen from '../screens/SettingsScreen';
import StorageScreen from '../screens/StorageScreen';
import TemplateScreen from '../screens/TemplateScreen';
import SplashScreen from '../screens/SplashScreen';
import { colors } from '../theme';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

function RootNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="Splash"
        component={SplashScreen}
        options={{ animation: 'fade' }}
      />
      <Stack.Screen name="Language" component={LanguageScreen} />
      <Stack.Screen
        name="Onboarding"
        component={OnboardingScreen}
        initialParams={{ step: 0 }}
      />
      <Stack.Screen name="Permissions" component={PermissionsScreen} />
      <Stack.Screen
        name="Camera"
        component={CameraScreen}
        options={{
          animation: 'fade',
          contentStyle: { backgroundColor: colors.dark.background },
        }}
      />
      <Stack.Screen
        name="PhotoViewer"
        component={PhotoViewerScreen}
        options={{
          animation: 'fade',
          contentStyle: { backgroundColor: colors.dark.background },
        }}
      />
      <Stack.Screen name="Storage" component={StorageScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen
        name="Template"
        component={TemplateScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
    </Stack.Navigator>
  );
}

export default RootNavigator;
