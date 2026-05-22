
'use client';

import { useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { useAuth } from '../provider';

export function useUser() {
  const auth = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) return;

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setLoading(false);
      } else {
        // Tenta entrar anonimamente se não houver usuário
        signInAnonymously(auth)
          .then((cred) => {
            setUser(cred.user);
            setLoading(false);
          })
          .catch((error) => {
            // Se der erro de configuração, pelo menos paramos o loading
            console.warn('Autenticação Anônima: Certifique-se de que o provedor está ativado no Console do Firebase.', error.message);
            setLoading(false);
          });
      }
    });

    return () => unsubscribe();
  }, [auth]);

  return { user, loading };
}
