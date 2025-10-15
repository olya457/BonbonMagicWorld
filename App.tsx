import React from 'react';
import AppNavigator from './src/navigation/AppNavigator';
import { MusicProvider } from './src/context/MusicContext';

export default function App() {
  return (
    <MusicProvider>
      <AppNavigator />
    </MusicProvider>
  );
}
