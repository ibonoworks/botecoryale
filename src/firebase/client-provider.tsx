
'use client';

import React, { useMemo } from 'react';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import { firebaseConfig } from './config';
import { FirebaseProvider } from './provider';

export const FirebaseClientProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const services = useMemo(() => {
    // Verifica se a chave é válida antes de tentar inicializar
    const hasValidConfig = firebaseConfig.apiKey && firebaseConfig.apiKey !== 'undefined';
    
    if (!hasValidConfig) {
      console.warn('Firebase: Chave de API ausente ou inválida. Conecte seu projeto no console do Firebase Studio.');
      return { app: null, firestore: null, auth: null };
    }

    try {
      const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
      const firestore = getFirestore(app);
      const auth = getAuth(app);
      return { app, firestore, auth };
    } catch (error) {
      console.error('Erro ao inicializar Firebase:', error);
      return { app: null, firestore: null, auth: null };
    }
  }, []);

  return (
    <FirebaseProvider 
      app={services.app as FirebaseApp} 
      firestore={services.firestore as Firestore} 
      auth={services.auth as Auth}
    >
      {children}
    </FirebaseProvider>
  );
};
