import { create } from 'zustand';
import { addMonthsToKey, currentMonthKey } from '@/shared/utils/date';

type MonthState = {
  monthKey: string;
  setMonthKey: (key: string) => void;
  shiftMonth: (delta: number) => void;
};

/** Mês selecionado, compartilhado entre Resumo, Lançamentos, Orçamentos e Relatórios. */
export const useMonthStore = create<MonthState>((set) => ({
  monthKey: currentMonthKey(),
  setMonthKey: (monthKey) => set({ monthKey }),
  shiftMonth: (delta) => set((state) => ({ monthKey: addMonthsToKey(state.monthKey, delta) })),
}));
