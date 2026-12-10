import { createStore } from "zustand/vanilla";

export type TableDensity = "comfortable" | "compact";

export interface UiState {
  tableDensity: TableDensity;
}

export interface UiActions {
  setTableDensity: (density: TableDensity) => void;
  resetPreferences: () => void;
}

export type UiStore = UiState & UiActions;

const defaultState: UiState = {
  tableDensity: "comfortable",
};

export function createUiStore(initialState: UiState = defaultState) {
  return createStore<UiStore>()((set) => ({
    ...initialState,

    setTableDensity: (tableDensity) => set({ tableDensity }),

    resetPreferences: () => set(defaultState),
  }));
}
