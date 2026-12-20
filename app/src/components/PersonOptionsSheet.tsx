import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { RetirerIcon, type IconProps } from '@/brand/generated/icons';
import { fr } from '@/i18n/fr';
import { space, useTheme } from '@/theme';

import { BottomSheet, SheetRow } from './BottomSheet';
import { Button } from './Button';
import { ErrorText } from './ErrorText';
import { Text } from './Text';

export type QuietAction = 'remove' | 'block';

type PersonOptionsSheetProps = {
  /** Les gestes rares, rangés derrière « ⋯ » (JC, 20 déc.) : retirer de ma tribu, bloquer. */
  actions: QuietAction[];
  visible: boolean;
  onClose: () => void;
  onConfirm: (action: QuietAction) => void;
  pending: boolean;
  error: string | null;
};

/**
 * Le petit menu derrière « ⋯ » sur le profil d'une personne. On choisit, puis on confirme dans le
 * même panneau : le profil reste consacré à ce qu'on partage avec elle.
 */
export function PersonOptionsSheet({ visible, onClose, ...rest }: PersonOptionsSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose} closeLabel={fr.person.closeOptions}>
      <Options onClose={onClose} {...rest} />
    </BottomSheet>
  );
}

/** Le contenu du panneau. Monté à chaque ouverture : on repart toujours du menu. */
function Options({ actions, onClose, onConfirm, pending, error }: Omit<PersonOptionsSheetProps, 'visible'>) {
  const { colors } = useTheme();
  const [step, setStep] = useState<QuietAction | null>(null);

  if (step) {
    return (
      <View style={styles.panel}>
        <Text variant="heading" accessibilityRole="header">
          {step === 'remove' ? fr.person.confirm.removeTitle : fr.person.confirm.blockTitle}
        </Text>
        <Text>{step === 'remove' ? fr.person.confirm.removeBody : fr.person.confirm.blockBody}</Text>
        <ErrorText message={error} />
        <Button
          label={step === 'remove' ? fr.person.confirm.yesRemove : fr.person.confirm.yesBlock}
          variant="accent"
          loading={pending}
          onPress={() => onConfirm(step)}
        />
        <Button label={fr.common.cancel} variant="ghost" disabled={pending} onPress={onClose} />
      </View>
    );
  }

  return (
    <View accessibilityLabel={fr.person.options}>
      {actions.map((action, index) => (
        <View key={action}>
          {index > 0 ? <View style={[styles.rule, { backgroundColor: colors.border }]} /> : null}
          <SheetRow
            icon={action === 'remove' ? RetirerIcon : BlockIcon}
            label={fr.person.actions[action]}
            color={action === 'block' ? colors.accent : colors.text}
            onPress={() => setStep(action)}
          />
        </View>
      ))}
    </View>
  );
}

/** Un cercle barré au trait, de la même épaisseur que les icônes du kit. */
function BlockIcon({ size = 24, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Circle cx={32} cy={32} r={21} stroke={color} strokeWidth={5.5} />
      <Path d="M17 47 L47 17" stroke={color} strokeWidth={5.5} strokeLinecap="round" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  panel: { gap: space[4], paddingHorizontal: space[5], paddingBottom: space[2] },
  rule: { height: StyleSheet.hairlineWidth, marginHorizontal: space[5] },
});
