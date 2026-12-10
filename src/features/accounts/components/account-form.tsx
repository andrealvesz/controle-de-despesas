import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Chip, ChipRow, Field } from '@/shared/components';
import { ACCOUNT_COLORS, colors, spacing, typography } from '@/shared/theme';
import { parseToCents } from '@/shared/utils/money';
import {
  ACCOUNT_TYPE_LABELS,
  type Account,
  type AccountType,
  type NewAccountInput,
} from '../types';

type Props = {
  initial?: Account;
  submitting?: boolean;
  onSubmit: (input: NewAccountInput) => void;
};

const TYPES = Object.keys(ACCOUNT_TYPE_LABELS) as AccountType[];

const centsToText = (cents?: number) => (cents ? (cents / 100).toFixed(2).replace('.', ',') : '');

function parseDay(text: string): number | null {
  const n = Number(text);
  return Number.isInteger(n) && n >= 1 && n <= 28 ? n : null;
}

export function AccountForm({ initial, submitting, onSubmit }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [type, setType] = useState<AccountType>(initial?.type ?? 'checking');
  const [balance, setBalance] = useState(centsToText(initial?.initialBalanceCents));
  const [color, setColor] = useState(initial?.color ?? ACCOUNT_COLORS[0]);
  const [closingDay, setClosingDay] = useState(initial?.closingDay?.toString() ?? '');
  const [dueDay, setDueDay] = useState(initial?.dueDay?.toString() ?? '');
  const [limit, setLimit] = useState(centsToText(initial?.limitCents));
  const [error, setError] = useState<string | null>(null);

  const isCard = type === 'credit_card';

  const submit = () => {
    if (!name.trim()) return setError('Informe um nome para a conta.');
    if (isCard) {
      const closing = parseDay(closingDay);
      const due = parseDay(dueDay);
      if (!closing || !due) return setError('Fechamento e vencimento devem ser dias de 1 a 28.');
      onSubmit({
        name: name.trim(),
        type,
        color,
        initialBalanceCents: 0,
        closingDay: closing,
        dueDay: due,
        limitCents: parseToCents(limit) ?? 0,
      });
      return;
    }
    const initialBalanceCents = balance.trim() ? parseToCents(balance) : 0;
    if (initialBalanceCents === null) return setError('Saldo inicial inválido.');
    onSubmit({ name: name.trim(), type, color, initialBalanceCents });
  };

  return (
    <View style={styles.form}>
      <Field label="Nome" value={name} onChangeText={setName} placeholder="Ex.: Nubank" />
      <View style={styles.group}>
        <Text style={styles.label}>Tipo</Text>
        <ChipRow>
          {TYPES.map((t) => (
            <Chip
              key={t}
              label={ACCOUNT_TYPE_LABELS[t]}
              selected={t === type}
              onPress={() => setType(t)}
            />
          ))}
        </ChipRow>
      </View>
      {isCard ? (
        <>
          <Field
            label="Dia de fechamento (1–28)"
            value={closingDay}
            onChangeText={setClosingDay}
            keyboardType="number-pad"
          />
          <Field
            label="Dia de vencimento (1–28)"
            value={dueDay}
            onChangeText={setDueDay}
            keyboardType="number-pad"
          />
          <Field
            label="Limite"
            value={limit}
            onChangeText={setLimit}
            keyboardType="decimal-pad"
            placeholder="0,00"
          />
        </>
      ) : (
        <Field
          label="Saldo inicial"
          value={balance}
          onChangeText={setBalance}
          keyboardType="decimal-pad"
          placeholder="0,00"
        />
      )}
      <View style={styles.group}>
        <Text style={styles.label}>Cor</Text>
        <ChipRow>
          {ACCOUNT_COLORS.map((c) => (
            <Chip
              key={c}
              label={c === color ? '● ' + c : '○ ' + c}
              selected={c === color}
              onPress={() => setColor(c)}
            />
          ))}
        </ChipRow>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button
        title={initial ? 'Salvar alterações' : 'Criar conta'}
        onPress={submit}
        disabled={submitting}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  group: { gap: spacing.xs },
  label: { color: colors.inkMuted, ...typography.label },
  error: { ...typography.body, color: colors.expense },
});
