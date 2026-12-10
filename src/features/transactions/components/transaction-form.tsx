import { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { AccountChips, useAccounts } from '@/features/accounts';
import { CategoryChips, useCategories } from '@/features/categories';
import { Button, Chip, ChipRow, Field, FormTop, HeroField } from '@/shared/components';
import { colors, spacing, typography } from '@/shared/theme';
import { addDays, isValidISODate, todayISO } from '@/shared/utils/date';
import { parseToCents, sanitizeMoney } from '@/shared/utils/money';
import type { NewTransactionInput, Recurrence, Transaction, TransactionType } from '../types';
import { parseQuickEntry } from '../utils/parse-quick-entry';

type Props = {
  /** Quando presente, o formulário edita este lançamento (sem opções de repetição). */
  initial?: Transaction;
  /** Campos já preenchidos num lançamento novo, ex.: o pagamento de uma fatura. */
  defaults?: Partial<
    Pick<Transaction, 'type' | 'amountCents' | 'description' | 'accountId' | 'toAccountId'>
  >;
  submitting?: boolean;
  onSubmit: (input: NewTransactionInput) => void;
};

const TYPE_LABELS: Record<TransactionType, string> = {
  expense: 'Despesa',
  income: 'Receita',
  transfer: 'Transferência',
};

const RECURRENCE_LABELS: Record<Recurrence, string> = {
  none: 'Única',
  installments: 'Parcelada',
  monthly: 'Fixa mensal',
};

const centsToText = (cents: number) => (cents / 100).toFixed(2).replace('.', ',');

export function TransactionForm({ initial, defaults, submitting, onSubmit }: Props) {
  const { data: accounts = [] } = useAccounts();
  const { data: categories = [] } = useCategories();
  const start = initial ?? defaults;

  const [quickText, setQuickText] = useState('');
  const [type, setType] = useState<TransactionType>(start?.type ?? 'expense');
  const [amount, setAmount] = useState(start?.amountCents ? centsToText(start.amountCents) : '');
  const [description, setDescription] = useState(start?.description ?? '');
  const [date, setDate] = useState(initial?.date ?? todayISO());
  const [accountId, setAccountId] = useState<string | undefined>(start?.accountId);
  const [toAccountId, setToAccountId] = useState<string | undefined>(start?.toAccountId);
  const [categoryId, setCategoryId] = useState<string | undefined>(initial?.categoryId);
  const [tags, setTags] = useState(initial?.tags.join(', ') ?? '');
  const [paid, setPaid] = useState(initial?.paid ?? true);
  const [recurrence, setRecurrence] = useState<Recurrence>('none');
  const [installments, setInstallments] = useState('2');
  const [error, setError] = useState<string | null>(null);

  const selectedAccount = accounts.find((a) => a.id === accountId);
  const isCardPurchase = selectedAccount?.type === 'credit_card' && type === 'expense';
  const categoryKind = type === 'income' ? 'income' : 'expense';

  const applyQuickEntry = () => {
    const parsed = parseQuickEntry(quickText, todayISO());
    if (!parsed) return setError('Não encontrei um valor. Ex.: "almoço 35,90 ontem".');
    setError(null);
    setType(parsed.type);
    setAmount(centsToText(parsed.amountCents));
    setDescription(parsed.description);
    setDate(parsed.date);
    setCategoryId(undefined);
    setQuickText('');
  };

  const submit = () => {
    const amountCents = parseToCents(amount);
    if (!amountCents) return setError('Informe um valor maior que zero.');
    if (!description.trim()) return setError('Informe uma descrição.');
    if (!isValidISODate(date)) return setError('Data inválida. Use AAAA-MM-DD.');
    if (!accountId) return setError('Escolha a conta.');
    if (type === 'transfer' && (!toAccountId || toAccountId === accountId)) {
      return setError('Escolha uma conta de destino diferente da origem.');
    }
    const count = Number(installments);
    if (recurrence === 'installments' && (!Number.isInteger(count) || count < 2 || count > 60)) {
      return setError('Número de parcelas deve ficar entre 2 e 60.');
    }
    setError(null);
    onSubmit({
      description: description.trim(),
      amountCents,
      type,
      date,
      accountId,
      toAccountId: type === 'transfer' ? toAccountId : undefined,
      categoryId: type === 'transfer' ? undefined : categoryId,
      tags: tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      paid: isCardPurchase || type === 'transfer' ? true : paid,
      recurrence: initial ? 'none' : recurrence,
      installments: recurrence === 'installments' ? count : undefined,
    });
  };

  return (
    <View>
      <FormTop>
        <ChipRow>
          {(Object.keys(TYPE_LABELS) as TransactionType[]).map((t) => (
            <Chip
              key={t}
              onNight
              label={TYPE_LABELS[t]}
              selected={t === type}
              onPress={() => setType(t)}
            />
          ))}
        </ChipRow>
        <HeroField
          label="Valor"
          prefix="R$"
          value={amount}
          onChangeText={(text) => setAmount(sanitizeMoney(text))}
          keyboardType="decimal-pad"
          placeholder="0,00"
        />
      </FormTop>

      <View style={styles.form}>
        {!start ? (
          <View style={styles.group}>
            <Field
              label="Lançamento rápido"
              value={quickText}
              onChangeText={setQuickText}
              placeholder='Ex.: "almoço 35,90 ontem" ou "recebi 3000 salário"'
              onSubmitEditing={applyQuickEntry}
              returnKeyType="done"
            />
            <Button
              title="Preencher a partir do texto"
              variant="secondary"
              onPress={applyQuickEntry}
            />
          </View>
        ) : null}

        <Field label="Descrição" value={description} onChangeText={setDescription} />

        <View style={styles.group}>
          <Field
            label="Data (AAAA-MM-DD)"
            value={date}
            onChangeText={setDate}
            autoCapitalize="none"
          />
          <ChipRow>
            <Chip label="Hoje" onPress={() => setDate(todayISO())} />
            <Chip label="Ontem" onPress={() => setDate(addDays(todayISO(), -1))} />
          </ChipRow>
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>{type === 'transfer' ? 'Conta de origem' : 'Conta'}</Text>
          {accounts.length === 0 ? (
            <Text style={styles.hint}>Crie uma conta na aba Contas antes de lançar.</Text>
          ) : (
            <AccountChips accounts={accounts} value={accountId} onChange={setAccountId} />
          )}
        </View>

        {type === 'transfer' ? (
          <View style={styles.group}>
            <Text style={styles.label}>Conta de destino (cartão = pagamento de fatura)</Text>
            <AccountChips
              accounts={accounts.filter((a) => a.id !== accountId)}
              value={toAccountId}
              onChange={setToAccountId}
            />
          </View>
        ) : (
          <View style={styles.group}>
            <Text style={styles.label}>Categoria</Text>
            <CategoryChips
              categories={categories}
              kind={categoryKind}
              value={categoryId}
              onChange={setCategoryId}
            />
          </View>
        )}

        <Field
          label="Tags (separadas por vírgula)"
          value={tags}
          onChangeText={setTags}
          placeholder="viagem, casal"
          autoCapitalize="none"
        />

        {type !== 'transfer' && !isCardPurchase ? (
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>{type === 'income' ? 'Já recebido' : 'Já pago'}</Text>
            <Switch value={paid} onValueChange={setPaid} />
          </View>
        ) : null}

        {!initial && type !== 'transfer' ? (
          <View style={styles.group}>
            <Text style={styles.label}>Repetição</Text>
            <ChipRow>
              {(Object.keys(RECURRENCE_LABELS) as Recurrence[]).map((r) => (
                <Chip
                  key={r}
                  label={RECURRENCE_LABELS[r]}
                  selected={r === recurrence}
                  onPress={() => setRecurrence(r)}
                />
              ))}
            </ChipRow>
            {recurrence === 'installments' ? (
              <Field
                label="Número de parcelas (o valor acima é o total)"
                value={installments}
                onChangeText={setInstallments}
                keyboardType="number-pad"
              />
            ) : null}
            {recurrence === 'monthly' ? (
              <Text style={styles.hint}>
                Cria 12 ocorrências mensais pendentes, com o mesmo valor.
              </Text>
            ) : null}
          </View>
        ) : null}

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button
          title={initial ? 'Salvar alterações' : 'Salvar lançamento'}
          onPress={submit}
          disabled={submitting}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { padding: spacing.md, gap: spacing.md },
  group: { gap: spacing.sm },
  label: { color: colors.inkMuted, ...typography.label },
  hint: { color: colors.inkMuted, ...typography.caption },
  error: { ...typography.body, color: colors.expense },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  switchLabel: { color: colors.ink, ...typography.body },
});
