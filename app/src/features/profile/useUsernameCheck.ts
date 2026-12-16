import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { isUsernameAvailable } from './api';
import { validateUsername } from './validation';

export type UsernameAvailability = 'idle' | 'checking' | 'available' | 'taken';

const DEBOUNCE_MS = 400;

/**
 * Dit si un nom d'utilisateur est libre pendant que la personne tape.
 * On attend une courte pause avant de demander à la base, pour ne pas l'interroger à chaque lettre.
 */
export function useUsernameCheck(input: string, current?: string): UsernameAvailability {
  const checked = validateUsername(input);
  const candidate = checked.ok && checked.value !== current ? checked.value : null;
  const [settled, setSettled] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(candidate), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [candidate]);

  const query = useQuery({
    queryKey: ['username-available', settled],
    queryFn: () => isUsernameAvailable(settled as string),
    enabled: settled !== null,
    staleTime: 10_000,
    retry: 0,
  });

  if (candidate === null) return 'idle';
  if (settled !== candidate || query.isPending) return 'checking';
  // En cas d'erreur réseau, on ne bloque pas : la base tranchera à l'envoi.
  if (query.isError) return 'idle';
  return query.data ? 'available' : 'taken';
}
