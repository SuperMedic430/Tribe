import { Text } from './Text';

/** Message d'erreur d'un formulaire, annoncé par le lecteur d'écran. */
export function ErrorText({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <Text variant="caption" tone="accent" accessibilityRole="alert" accessibilityLiveRegion="polite">
      {message}
    </Text>
  );
}
