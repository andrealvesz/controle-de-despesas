import { Ionicons } from '@expo/vector-icons';
import { useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { colors, touchTarget } from '@/shared/theme';
import { Field } from './field';

type Props = Omit<ComponentProps<typeof Field>, 'secureTextEntry' | 'trailing'>;

/** Campo de senha com o botão de ver o que foi digitado. */
export function PasswordField({ label, ...rest }: Props) {
  const [visible, setVisible] = useState(false);
  return (
    <Field
      label={label}
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoCorrect={false}
      trailing={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${visible ? 'Ocultar' : 'Mostrar'} o campo ${label}`}
          onPress={() => setVisible((v) => !v)}
          style={styles.toggle}
        >
          <Ionicons
            name={visible ? 'eye-off-outline' : 'eye-outline'}
            size={22}
            color={colors.inkMuted}
          />
        </Pressable>
      }
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  toggle: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
