import { useQueryClient } from '@tanstack/react-query';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { Alert } from 'react-native';
import { applyImport, prepareImport } from '../services/import-service';
import type { ImportData } from '../utils/parse-import';

// Planilhas e outros arquivos binários fazem a leitura falhar com um erro técnico do sistema.
const readText = (uri: string) =>
  new File(uri).text().catch(() => {
    throw new Error(
      'Escolha o arquivo de importação, que termina em .json. Planilhas não são lidas.',
    );
  });

const fail = (error: unknown) =>
  Alert.alert('Não foi possível importar', error instanceof Error ? error.message : undefined);

/** Escolhe um arquivo, mostra o que será acrescentado e só grava após a confirmação. */
export function useImport() {
  const queryClient = useQueryClient();

  const confirm = async (data: ImportData) => {
    try {
      await applyImport(data);
      await queryClient.invalidateQueries();
      Alert.alert('Dados importados');
    } catch (error) {
      fail(error);
    }
  };

  return async () => {
    try {
      // Sem filtro de tipo: o iOS nem sempre reconhece o .json recebido por AirDrop.
      const picked = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
      if (picked.canceled) return;
      const data = await prepareImport(await readText(picked.assets[0].uri));
      const { accounts, transactions } = data;
      if (accounts.length + transactions.length === 0) {
        Alert.alert('Nada novo', 'Tudo o que está no arquivo já foi importado.');
        return;
      }
      Alert.alert(
        'Importar dados?',
        `Contas: ${accounts.length}\nLançamentos: ${transactions.length}\n\nNada do que já existe é alterado.`,
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Importar', onPress: () => void confirm(data) },
        ],
      );
    } catch (error) {
      fail(error);
    }
  };
}
