import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { createInitialData } from '@/src/constants/initialBudget';
import {
  addCategory,
  clearMonthOverride,
  deleteCategory,
  saveMonthOverride,
  setThemeMode,
  setTotalMonthlyBudget,
  updateCategory,
} from '@/src/services/budgetService';
import { addExpense, deleteExpense, updateExpense } from '@/src/services/expenseService';
import {
  backupToCloud,
  fetchCloudBackup,
  isFirebaseConfigured,
  signInWithEmail,
  signOutAccount,
  signUpWithEmail,
  subscribeToAuth,
  type AuthAccount,
} from '@/src/services/firebaseService';
import { addRecurring, deleteRecurring, generateDueExpenses, updateRecurring, type GenerateResult } from '@/src/services/recurringExpenseService';
import { clearLoadCache, loadAppData, saveAppData } from '@/src/services/storageService';
import type { AppData, DeleteCategoryAction, MonthBudgetOverride, MonthSummary, ThemeMode } from '@/src/types/budget';
import type { CategoryInput } from '@/src/types/category';
import type { RecurringInput } from '@/src/types/recurringExpense';
import type { ExpenseInput } from '@/src/types/transaction';
import { getMonthSummary } from '@/src/utils/calculations';
import { currentMonthKey } from '@/src/utils/date';
import { withTimestamp } from '@/src/utils/data';
import { errorMessage } from '@/src/utils/errors';

interface BudgetContextValue {
  ready: boolean;
  loadError: string | null;
  storageError: string | null;
  data: AppData;
  viewMonth: string;
  summary: MonthSummary;
  setViewMonth: (monthKey: string) => void;
  reload: () => void;
  retrySave: () => void;
  addCategory: (input: CategoryInput) => void;
  updateCategory: (id: string, input: CategoryInput) => void;
  deleteCategory: (id: string, action: DeleteCategoryAction) => void;
  addExpense: (input: ExpenseInput) => void;
  updateExpense: (id: string, input: ExpenseInput) => void;
  deleteExpense: (id: string) => void;
  addRecurring: (input: RecurringInput) => void;
  updateRecurring: (id: string, input: RecurringInput) => void;
  deleteRecurring: (id: string) => void;
  generateDue: () => GenerateResult;
  setTotalMonthlyBudget: (amount: number) => void;
  saveMonthOverride: (override: MonthBudgetOverride) => void;
  clearMonthOverride: (monthKey: string) => void;
  setThemeMode: (theme: ThemeMode) => void;
  account: AuthAccount | null;
  authReady: boolean;
  firebaseConfigured: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOutAccount: () => Promise<void>;
  backupNow: () => Promise<void>;
  fetchCloudBackup: () => Promise<AppData>;
  applyCloudData: (next: AppData) => Promise<void>;
}

const BudgetContext = createContext<BudgetContextValue | null>(null);

export function BudgetProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => createInitialData());
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [viewMonth, setViewMonth] = useState(currentMonthKey);
  const [attempt, setAttempt] = useState(0);
  const [account, setAccount] = useState<AuthAccount | null>(null);
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured());
  const dataRef = useRef(data);
  const readyRef = useRef(false);
  dataRef.current = data;

  useEffect(() => {
    let active = true;
    clearLoadCache();
    loadAppData()
      .then((loaded) => {
        if (!active) return;
        dataRef.current = loaded;
        readyRef.current = true;
        setData(loaded);
        setLoadError(null);
        setReady(true);
      })
      .catch((error) => {
        if (!active) return;
        readyRef.current = false;
        setLoadError(errorMessage(error, 'MyBudget could not open saved data.'));
        setReady(false);
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  useEffect(() => {
    const unsubscribe = subscribeToAuth((next) => {
      setAccount(next);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const persist = useCallback((next: AppData) => {
    dataRef.current = next;
    setData(next);
    saveAppData(next)
      .then(() => setStorageError(null))
      .catch(() => setStorageError('Changes could not be saved on this phone.'));
  }, []);

  const commit = useCallback(
    (updater: (current: AppData) => AppData) => {
      if (!readyRef.current) throw new Error('MyBudget is still opening.');
      persist(updater(dataRef.current));
    },
    [persist],
  );

  const summary = useMemo(() => getMonthSummary(data, viewMonth), [data, viewMonth]);

  const value = useMemo<BudgetContextValue>(
    () => ({
      ready,
      loadError,
      storageError,
      data,
      viewMonth,
      summary,
      setViewMonth,
      reload: () => setAttempt((current) => current + 1),
      retrySave: () => {
        saveAppData(dataRef.current)
          .then(() => setStorageError(null))
          .catch(() => setStorageError('Changes could not be saved on this phone.'));
      },
      addCategory: (input) => commit((current) => addCategory(current, input)),
      updateCategory: (id, input) => commit((current) => updateCategory(current, id, input)),
      deleteCategory: (id, action) => commit((current) => deleteCategory(current, id, action)),
      addExpense: (input) => commit((current) => addExpense(current, input)),
      updateExpense: (id, input) => commit((current) => updateExpense(current, id, input)),
      deleteExpense: (id) => commit((current) => deleteExpense(current, id)),
      addRecurring: (input) => commit((current) => addRecurring(current, input)),
      updateRecurring: (id, input) => commit((current) => updateRecurring(current, id, input)),
      deleteRecurring: (id) => commit((current) => deleteRecurring(current, id)),
      generateDue: () => {
        const result = generateDueExpenses(dataRef.current);
        if (result.created > 0) persist(result.data);
        return result;
      },
      setTotalMonthlyBudget: (amount) => commit((current) => setTotalMonthlyBudget(current, amount)),
      saveMonthOverride: (override) => commit((current) => saveMonthOverride(current, override)),
      clearMonthOverride: (monthKey) => commit((current) => clearMonthOverride(current, monthKey)),
      setThemeMode: (theme) => commit((current) => setThemeMode(current, theme)),
      account,
      authReady,
      firebaseConfigured: isFirebaseConfigured(),
      signIn: signInWithEmail,
      signUp: signUpWithEmail,
      signOutAccount,
      backupNow: async () => {
        if (!account) throw new Error('Sign in before backing up.');
        const timestamp = new Date().toISOString();
        const stamped = withTimestamp(
          {
            ...dataRef.current,
            settings: { ...dataRef.current.settings, lastBackupAt: timestamp },
          },
          timestamp,
        );
        await backupToCloud(stamped, account.uid);
        persist(stamped);
      },
      fetchCloudBackup: async () => {
        if (!account) throw new Error('Sign in before restoring.');
        return fetchCloudBackup(account.uid);
      },
      applyCloudData: async (next) => {
        persist(next);
      },
    }),
    [account, authReady, commit, data, loadError, persist, ready, storageError, summary, viewMonth],
  );

  return <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>;
}

export function useBudget(): BudgetContextValue {
  const value = useContext(BudgetContext);
  if (!value) throw new Error('useBudget must be used within BudgetProvider.');
  return value;
}
