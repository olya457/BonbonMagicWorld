import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import Music from '../native/Music';

type Ctx = { enabled: boolean; setEnabled: (on: boolean) => void };
const MusicCtx = createContext<Ctx>({ enabled: true, setEnabled: () => {} });

export const MusicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [enabled, setEnabled] = useState(true);       
  const enabledRef = useRef(enabled);                 
  enabledRef.current = enabled;

  useEffect(() => {
    const onAppStateChange = (s: AppStateStatus) => {
      if (s === 'active') {
        if (enabledRef.current) Music.setEnabled(true);
      } else {
        Music.setEnabled(false);
      }
    };
    const sub = AppState.addEventListener('change', onAppStateChange);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    Music.setEnabled(enabled).catch(() => {});
  }, [enabled]);

  const toggle = (on: boolean) => setEnabled(on);

  return (
    <MusicCtx.Provider value={{ enabled, setEnabled: toggle }}>
      {children}
    </MusicCtx.Provider>
  );
};

export const useMusic = () => useContext(MusicCtx);
