import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { AppState, Platform } from 'react-native';

import type { Database } from './database.types';
import { readEnv } from './env';
import { createChunkedSecureStorage, type SessionStorage } from './secure-storage';

export type TribeClient = SupabaseClient<Database>;

// Sur le téléphone : le trousseau, lisible seulement quand l'appareil est déverrouillé,
// et jamais copié vers un autre appareil par une sauvegarde.
function nativeStorage(): SessionStorage {
  const options: SecureStore.SecureStoreOptions = {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  };
  return createChunkedSecureStorage({
    getItemAsync: (key) => SecureStore.getItemAsync(key, options),
    setItemAsync: (key, value) => SecureStore.setItemAsync(key, value, options),
    deleteItemAsync: (key) => SecureStore.deleteItemAsync(key, options),
  });
}

let client: TribeClient | undefined;

/**
 * Le client Supabase de l'app. Il n'utilise que la clé « publishable » : tout ce qu'il peut lire
 * ou écrire est décidé par les règles de sécurité de la base (RLS), pas par l'app.
 */
export function getSupabase(): TribeClient {
  if (client) return client;
  const env = readEnv();
  const isNative = Platform.OS === 'ios' || Platform.OS === 'android';

  client = createClient<Database>(env.supabaseUrl, env.supabasePublishableKey, {
    auth: {
      // Le web ne sert qu'à prévisualiser pendant le développement : la session n'y est pas gardée.
      ...(isNative ? { storage: nativeStorage() } : {}),
      persistSession: isNative,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      flowType: 'pkce',
    },
  });

  if (isNative) {
    // On ne renouvelle la session que lorsque l'app est à l'écran.
    const activeClient = client;
    AppState.addEventListener('change', (state) => {
      if (state === 'active') void activeClient.auth.startAutoRefresh();
      else void activeClient.auth.stopAutoRefresh();
    });
  }

  return client;
}
