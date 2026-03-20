import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CollectionScreen } from './src/screens/CollectionScreen';
import { ArtworkDetailScreen } from './src/screens/ArtworkDetailScreen';
import type { Artwork } from './src/models/Artwork';

export type RootStackParamList = {
  Collection: undefined;
  ArtworkDetail: { artwork: Artwork };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen
            name="Collection"
            component={CollectionScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ArtworkDetail"
            component={ArtworkDetailScreen}
            options={{
              title: '',
              headerBackTitle: '',
              headerShadowVisible: false,
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
