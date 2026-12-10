import { useRouter } from 'expo-router';
import {
  Alert,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { ACCOUNT_TYPE_LABELS, BalanceSplit, useAccounts } from '@/features/accounts';
import { useImport } from '@/features/backup';
import { MoneyText, PrivacyButton, useSettingsStore } from '@/features/settings';
import { SyncCard } from '@/features/sync';
import { useAccountBalances, useCsvBuilder, useTransactions } from '@/features/transactions';
import {
  Button,
  Card,
  EmptyState,
  ReadError,
  ScreenHeader,
  Skeleton,
  SkeletonRows,
  StatusStrip,
  headerValueStyle,
} from '@/shared/components';
import { colors, fonts, spacing, typography } from '@/shared/theme';
import { readState } from '@/shared/utils/read-state';

export default function AccountsScreen() {
  const router = useRouter();
  const { fontScale } = useWindowDimensions();
  const balances = useAccountBalances();
  const buildCsv = useCsvBuilder();
  const importData = useImport();
  const settings = useSettingsStore();
  const read = readState(useAccounts(), useTransactions());

  const cash = balances.filter((b) => b.account.type !== 'credit_card');
  const totalCents = cash.reduce((sum, b) => sum + b.balanceCents, 0);

  const exportCsv = async () => {
    try {
      await Share.share({ message: buildCsv(), title: 'Lançamentos (CSV)' });
    } catch {
      Alert.alert('Não foi possível exportar', 'Tente novamente.');
    }
  };

  return (
    <View style={styles.flex}>
      <StatusStrip />
      <ScrollView bounces={false}>
        <ScreenHeader
          title="Contas"
          action={<PrivacyButton color={colors.onNight} />}
          label={read.failed ? undefined : 'Nas suas contas'}
          value={
            read.loading ? (
              <Skeleton onNight height={headerValueStyle.lineHeight} width="70%" />
            ) : read.failed ? null : (
              <MoneyText
                cents={totalCents}
                numberOfLines={1}
                adjustsFontSizeToFit
                style={headerValueStyle}
              />
            )
          }
        >
          <View style={styles.headerEnd}>
            <BalanceSplit
              hidden={settings.privacyMode}
              items={cash.map((b) => ({
                id: b.account.id,
                name: b.account.name,
                balanceCents: b.balanceCents,
              }))}
            />
          </View>
        </ScreenHeader>
        <View style={styles.content}>
          {read.failed ? <ReadError onRetry={read.retry} /> : null}
          {read.loading ? <SkeletonRows count={3} /> : null}
          {read.ready ? (
            <Button title="+ Nova conta ou cartão" onPress={() => router.push('/account')} />
          ) : null}

          {!read.ready ? null : balances.length === 0 ? (
            <EmptyState
              title="Nenhuma conta ainda"
              hint="Cadastre contas, carteira ou cartões de crédito."
            />
          ) : (
            balances.map(({ account, balanceCents, availableLimitCents }) => {
              const isCard = account.type === 'credit_card';
              return (
                <Card key={account.id} style={styles.account}>
                  <View style={styles.row}>
                    <View style={[styles.dot, { backgroundColor: account.color }]} />
                    <View style={[styles.flex, { minWidth: 130 * fontScale }]}>
                      <Text style={styles.name}>{account.name}</Text>
                      <Text style={styles.muted}>{ACCOUNT_TYPE_LABELS[account.type]}</Text>
                    </View>
                    <View style={styles.right}>
                      <Text style={styles.muted}>{isCard ? 'Em aberto' : 'Saldo'}</Text>
                      <MoneyText
                        cents={isCard ? -balanceCents : balanceCents}
                        style={styles.balance}
                      />
                    </View>
                  </View>
                  {isCard ? (
                    <Text style={styles.muted}>
                      Limite disponível:{' '}
                      <MoneyText cents={availableLimitCents ?? 0} style={styles.strong} />
                    </Text>
                  ) : null}
                  <View style={styles.actions}>
                    {isCard ? (
                      <View style={styles.flex}>
                        <Button
                          title="Ver fatura"
                          variant="secondary"
                          onPress={() =>
                            router.push({ pathname: '/invoice', params: { cardId: account.id } })
                          }
                        />
                      </View>
                    ) : null}
                    <View style={styles.flex}>
                      <Button
                        title="Editar"
                        variant="secondary"
                        onPress={() =>
                          router.push({ pathname: '/account', params: { id: account.id } })
                        }
                      />
                    </View>
                  </View>
                </Card>
              );
            })
          )}

          {read.ready ? (
            <Button
              title="Gerenciar categorias"
              variant="secondary"
              onPress={() => router.push('/categories')}
            />
          ) : null}

          <Text style={styles.section}>Conta e sincronização</Text>
          <SyncCard onLoginPress={() => router.push('/login')} />

          <Text style={styles.section}>Ajustes</Text>
          <Card style={styles.settings}>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Ocultar valores</Text>
              <Switch value={settings.privacyMode} onValueChange={settings.setPrivacyMode} />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Bloqueio por biometria</Text>
              <Switch value={settings.biometricLock} onValueChange={settings.setBiometricLock} />
            </View>
          </Card>
          {read.ready ? (
            <Button
              title="Exportar lançamentos (CSV)"
              variant="secondary"
              onPress={() => void exportCsv()}
            />
          ) : null}
          {read.ready ? (
            <Button
              title="Importar dados de um arquivo"
              variant="secondary"
              onPress={() => void importData()}
            />
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md },
  account: { gap: spacing.sm },
  headerEnd: { paddingBottom: spacing.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
  dot: { width: 14, height: 14, borderRadius: 7 },
  name: { color: colors.ink, ...typography.bodyStrong },
  muted: { color: colors.inkMuted, ...typography.caption },
  strong: { color: colors.ink, fontFamily: fonts.semibold },
  right: { alignItems: 'flex-end', marginLeft: 'auto' },
  balance: { color: colors.ink, ...typography.title },
  actions: { flexDirection: 'row', gap: spacing.sm },
  section: { ...typography.heading, color: colors.ink, marginTop: spacing.sm },
  settings: { gap: spacing.md },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  switchLabel: { color: colors.ink, flexShrink: 1, ...typography.bodyStrong },
});
