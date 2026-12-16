import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** Vrai quand la personne a demandé de réduire les animations dans les réglages du téléphone. */
export function useMouvementReduit(): boolean {
  const [reduit, setReduit] = useState(false);
  useEffect(() => {
    let actif = true;
    AccessibilityInfo.isReduceMotionEnabled().then((valeur) => {
      if (actif) setReduit(valeur);
    });
    const abonnement = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduit);
    return () => {
      actif = false;
      abonnement.remove();
    };
  }, []);
  return reduit;
}
