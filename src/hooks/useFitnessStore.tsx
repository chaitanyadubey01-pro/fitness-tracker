import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  CardioSessionLog,
  ChecklistItemState,
  CompletedSessionRecord,
  DashboardKPIs,
  DayOfWeek,
  DifficultyRating,
  FitnessStoreData,
  GymExerciseLog,
  RecoveryLog,
  UserPreferences,
} from '../types/fitness';
import {
  buildDefaultChecklistForDay,
  createEmptyStoreData,
  createOptionalSampleData,
  storageAdapter,
} from '../utilities/storage';
import { idbClearState, idbLoadState, idbSaveState } from '../utilities/indexedDb';
import { computeDashboardKPIs } from '../utilities/analytics';
import {
  AchievementItem,
  computeAchievements,
  getRecoveryRecommendation,
  RecoveryRecommendation,
} from '../utilities/achievements';
import { exportStoreToCSV, mergeCSVIntoStore } from '../utilities/csv';
import { WEEKLY_CALENDAR } from '../data/workbookData';
import { toISODate } from '../utilities/dateUtils';

interface FitnessContextValue {
  data: FitnessStoreData;
  storageBackend: 'indexeddb' | 'localstorage';
  isHydrated: boolean;
  kpis: DashboardKPIs;
  achievements: AchievementItem[];
  recoveryRecommendation: RecoveryRecommendation;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  toggleDaySessionComplete: (day: DayOfWeek, weekNumber?: number) => void;
  completeSessionWithDuration: (
    day: DayOfWeek,
    durationMin: number,
    notes?: string,
    weekNumber?: number
  ) => void;
  addGymLog: (entry: Omit<GymExerciseLog, 'id'>) => void;
  updateGymLog: (id: string, patch: Partial<Omit<GymExerciseLog, 'id'>>) => void;
  deleteGymLog: (id: string) => void;
  addCardioLog: (entry: Omit<CardioSessionLog, 'id'>) => void;
  updateCardioLog: (id: string, patch: Partial<Omit<CardioSessionLog, 'id'>>) => void;
  deleteCardioLog: (id: string) => void;
  addOrUpdateRecoveryLog: (entry: Omit<RecoveryLog, 'id'>) => void;
  getChecklist: (day: DayOfWeek, weekNumber?: number) => ReturnType<typeof buildDefaultChecklistForDay>;
  updateChecklistMeta: (
    day: DayOfWeek,
    patch: {
      startTime?: string;
      finishTime?: string;
      totalDuration?: string;
      warmUpCompleted?: boolean | null;
      mainWorkoutCompleted?: boolean | null;
      coolDownCompleted?: boolean | null;
      overallEnergy?: number;
      difficulty?: DifficultyRating | '';
      performanceNotes?: string;
      sessionCompleted?: boolean;
    },
    weekNumber?: number
  ) => void;
  toggleChecklistItem: (day: DayOfWeek, itemId: string, field?: 'done' | 'completed', weekNumber?: number) => void;
  updateChecklistItemNote: (day: DayOfWeek, itemId: string, notes: string, weekNumber?: number) => void;
  updateChecklistItems: (day: DayOfWeek, items: ChecklistItemState[], weekNumber?: number) => void;
  toggleRecoveryDrill: (drillId: string, date?: string) => void;
  setWeeklyAchievement: (text: string, weekNumber?: number) => void;
  loadSamplePreviewData: () => void;
  resetAllData: () => void;
  importStoreJSON: (json: string) => { ok: boolean; error?: string };
  exportStoreJSON: () => string;
  exportStoreCSV: () => string;
  importStoreCSV: (csvText: string) => { ok: boolean; importedCount?: number; error?: string };
}

const FitnessContext = createContext<FitnessContextValue | null>(null);

const checklistKey = (weekNumber: number, day: DayOfWeek) => `W${weekNumber}-${day}`;

export const FitnessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<FitnessStoreData>(() => {
    const fallback = storageAdapter.load();
    if (fallback && fallback.version === 1) return fallback;
    return createEmptyStoreData();
  });
  const [storageBackend, setStorageBackend] = useState<'indexeddb' | 'localstorage'>('localstorage');
  const [isHydrated, setIsHydrated] = useState(false);
  const skipFirstSave = useRef(true);

  // Hydrate from IndexedDB asynchronously on mount (migrating localStorage if needed)
  useEffect(() => {
    let active = true;
    (async () => {
      const idbData = await idbLoadState();
      if (!active) return;

      if (idbData && idbData.version === 1) {
        setData(idbData);
        setStorageBackend('indexeddb');
      } else {
        const localData = storageAdapter.load() ?? createEmptyStoreData();
        const savedOk = await idbSaveState(localData);
        if (!active) return;
        setStorageBackend(savedOk ? 'indexeddb' : 'localstorage');
      }
      setIsHydrated(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Persist every update to IndexedDB + lightweight localStorage backup mirror
  useEffect(() => {
    if (skipFirstSave.current) {
      skipFirstSave.current = false;
      return;
    }
    storageAdapter.save(data);
    void idbSaveState(data);
  }, [data]);

  const mutate = useCallback((updater: (prev: FitnessStoreData) => FitnessStoreData) => {
    setData((prev) => {
      const next = updater(prev);
      return { ...next, lastUpdated: new Date().toISOString() };
    });
  }, []);

  const updatePreferences = useCallback(
    (patch: Partial<UserPreferences>) => {
      mutate((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, ...patch },
      }));
    },
    [mutate]
  );

  const toggleDaySessionComplete = useCallback(
    (day: DayOfWeek, weekOverride?: number) => {
      mutate((prev) => {
        const weekNumber = weekOverride ?? prev.preferences.currentWeek;
        const exists = prev.completedSessions.find(
          (s) => s.weekNumber === weekNumber && s.day === day
        );
        const calendarItem = WEEKLY_CALENDAR.find((w) => w.day === day)!;
        const key = checklistKey(weekNumber, day);
        const currentChecklist =
          prev.dailyChecklists[key] ?? buildDefaultChecklistForDay(day, weekNumber);

        if (exists) {
          return {
            ...prev,
            completedSessions: prev.completedSessions.filter((s) => s.id !== exists.id),
            dailyChecklists: {
              ...prev.dailyChecklists,
              [key]: { ...currentChecklist, sessionCompleted: false },
            },
          };
        }

        const record: CompletedSessionRecord = {
          id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          date: toISODate(),
          day,
          weekNumber,
          sessionType: calendarItem.sessionType,
          category: calendarItem.category,
          notes: calendarItem.focus,
        };

        return {
          ...prev,
          completedSessions: [record, ...prev.completedSessions],
          dailyChecklists: {
            ...prev.dailyChecklists,
            [key]: { ...currentChecklist, sessionCompleted: true },
          },
        };
      });
    },
    [mutate]
  );

  const completeSessionWithDuration = useCallback(
    (day: DayOfWeek, durationMin: number, notes?: string, weekOverride?: number) => {
      mutate((prev) => {
        const weekNumber = weekOverride ?? prev.preferences.currentWeek;
        const calendarItem = WEEKLY_CALENDAR.find((w) => w.day === day)!;
        const key = checklistKey(weekNumber, day);
        const currentChecklist =
          prev.dailyChecklists[key] ?? buildDefaultChecklistForDay(day, weekNumber);
        const existingIdx = prev.completedSessions.findIndex(
          (s) => s.weekNumber === weekNumber && s.day === day
        );

        const nextSessions = [...prev.completedSessions];
        if (existingIdx >= 0) {
          nextSessions[existingIdx] = {
            ...nextSessions[existingIdx],
            durationMin,
            notes: notes ?? nextSessions[existingIdx].notes,
          };
        } else {
          nextSessions.unshift({
            id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            date: toISODate(),
            day,
            weekNumber,
            sessionType: calendarItem.sessionType,
            category: calendarItem.category,
            durationMin,
            notes: notes || calendarItem.focus,
          });
        }

        return {
          ...prev,
          completedSessions: nextSessions,
          dailyChecklists: {
            ...prev.dailyChecklists,
            [key]: {
              ...currentChecklist,
              totalDuration: `${durationMin} min`,
              sessionCompleted: true,
              performanceNotes: notes ?? currentChecklist.performanceNotes,
            },
          },
        };
      });
    },
    [mutate]
  );

  const addGymLog = useCallback(
    (entry: Omit<GymExerciseLog, 'id'>) => {
      mutate((prev) => ({
        ...prev,
        gymLogs: [
          { ...entry, id: `gym-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
          ...prev.gymLogs,
        ],
      }));
    },
    [mutate]
  );

  const updateGymLog = useCallback(
    (id: string, patch: Partial<Omit<GymExerciseLog, 'id'>>) => {
      mutate((prev) => ({
        ...prev,
        gymLogs: prev.gymLogs.map((g) => (g.id === id ? { ...g, ...patch } : g)),
      }));
    },
    [mutate]
  );

  const deleteGymLog = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        gymLogs: prev.gymLogs.filter((g) => g.id !== id),
      }));
    },
    [mutate]
  );

  const addCardioLog = useCallback(
    (entry: Omit<CardioSessionLog, 'id'>) => {
      mutate((prev) => {
        const newLog: CardioSessionLog = {
          ...entry,
          id: `cardio-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        };
        const alreadyCompleted = prev.completedSessions.some(
          (s) => s.weekNumber === entry.weekNumber && s.day === entry.day
        );
        const calendarItem = WEEKLY_CALENDAR.find((w) => w.day === entry.day);
        const completedSessions = alreadyCompleted
          ? prev.completedSessions
          : [
              {
                id: `sess-${Date.now()}`,
                date: entry.date,
                day: entry.day,
                weekNumber: entry.weekNumber,
                sessionType: calendarItem?.sessionType ?? 'Outdoor Cardio',
                category: 'cardio' as const,
                durationMin: entry.totalDurationMin,
                distanceKm: entry.distanceKm,
                notes: entry.improvementNote || entry.sessionName,
              },
              ...prev.completedSessions,
            ];
        return {
          ...prev,
          cardioLogs: [newLog, ...prev.cardioLogs],
          completedSessions,
        };
      });
    },
    [mutate]
  );

  const updateCardioLog = useCallback(
    (id: string, patch: Partial<Omit<CardioSessionLog, 'id'>>) => {
      mutate((prev) => ({
        ...prev,
        cardioLogs: prev.cardioLogs.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }));
    },
    [mutate]
  );

  const deleteCardioLog = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        cardioLogs: prev.cardioLogs.filter((c) => c.id !== id),
      }));
    },
    [mutate]
  );

  const addOrUpdateRecoveryLog = useCallback(
    (entry: Omit<RecoveryLog, 'id'>) => {
      mutate((prev) => {
        const existingIndex = prev.recoveryLogs.findIndex(
          (r) => r.weekNumber === entry.weekNumber && r.day === entry.day
        );
        if (existingIndex >= 0) {
          const copy = [...prev.recoveryLogs];
          copy[existingIndex] = { ...copy[existingIndex], ...entry };
          return { ...prev, recoveryLogs: copy };
        }
        return {
          ...prev,
          recoveryLogs: [
            { ...entry, id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
            ...prev.recoveryLogs,
          ],
        };
      });
    },
    [mutate]
  );

  const getChecklist = useCallback(
    (day: DayOfWeek, weekOverride?: number) => {
      const weekNumber = weekOverride ?? data.preferences.currentWeek;
      const key = checklistKey(weekNumber, day);
      return data.dailyChecklists[key] ?? buildDefaultChecklistForDay(day, weekNumber);
    },
    [data.dailyChecklists, data.preferences.currentWeek]
  );

  const updateChecklistMeta = useCallback(
    (
      day: DayOfWeek,
      patch: Partial<{
        startTime: string;
        finishTime: string;
        totalDuration: string;
        warmUpCompleted: boolean | null;
        mainWorkoutCompleted: boolean | null;
        coolDownCompleted: boolean | null;
        overallEnergy: number;
        difficulty: DifficultyRating | '';
        performanceNotes: string;
        sessionCompleted: boolean;
      }>,
      weekOverride?: number
    ) => {
      mutate((prev) => {
        const weekNumber = weekOverride ?? prev.preferences.currentWeek;
        const key = checklistKey(weekNumber, day);
        const existing =
          prev.dailyChecklists[key] ?? buildDefaultChecklistForDay(day, weekNumber);
        return {
          ...prev,
          dailyChecklists: {
            ...prev.dailyChecklists,
            [key]: { ...existing, ...patch },
          },
        };
      });
    },
    [mutate]
  );

  const toggleChecklistItem = useCallback(
    (day: DayOfWeek, itemId: string, field: 'done' | 'completed' = 'done', weekOverride?: number) => {
      mutate((prev) => {
        const weekNumber = weekOverride ?? prev.preferences.currentWeek;
        const key = checklistKey(weekNumber, day);
        const existing =
          prev.dailyChecklists[key] ?? buildDefaultChecklistForDay(day, weekNumber);
        const items = existing.items.map((item) => {
          if (item.id !== itemId) return item;
          const nextVal = !item[field];
          return field === 'done'
            ? { ...item, done: nextVal, completed: nextVal ? item.completed : false }
            : { ...item, completed: nextVal, done: nextVal ? true : item.done };
        });
        return {
          ...prev,
          dailyChecklists: {
            ...prev.dailyChecklists,
            [key]: { ...existing, items },
          },
        };
      });
    },
    [mutate]
  );

  const updateChecklistItemNote = useCallback(
    (day: DayOfWeek, itemId: string, notes: string, weekOverride?: number) => {
      mutate((prev) => {
        const weekNumber = weekOverride ?? prev.preferences.currentWeek;
        const key = checklistKey(weekNumber, day);
        const existing =
          prev.dailyChecklists[key] ?? buildDefaultChecklistForDay(day, weekNumber);
        const items = existing.items.map((item) =>
          item.id === itemId ? { ...item, notes } : item
        );
        return {
          ...prev,
          dailyChecklists: {
            ...prev.dailyChecklists,
            [key]: { ...existing, items },
          },
        };
      });
    },
    [mutate]
  );

  const updateChecklistItems = useCallback(
    (day: DayOfWeek, items: ChecklistItemState[], weekOverride?: number) => {
      mutate((prev) => {
        const weekNumber = weekOverride ?? prev.preferences.currentWeek;
        const key = checklistKey(weekNumber, day);
        const existing =
          prev.dailyChecklists[key] ?? buildDefaultChecklistForDay(day, weekNumber);
        return {
          ...prev,
          dailyChecklists: {
            ...prev.dailyChecklists,
            [key]: { ...existing, items },
          },
        };
      });
    },
    [mutate]
  );

  const toggleRecoveryDrill = useCallback(
    (drillId: string, date = toISODate()) => {
      mutate((prev) => {
        const current = prev.recoveryDrillsDone[date] ?? [];
        const exists = current.includes(drillId);
        return {
          ...prev,
          recoveryDrillsDone: {
            ...prev.recoveryDrillsDone,
            [date]: exists ? current.filter((id) => id !== drillId) : [...current, drillId],
          },
        };
      });
    },
    [mutate]
  );

  const setWeeklyAchievement = useCallback(
    (text: string, weekOverride?: number) => {
      mutate((prev) => {
        const w = weekOverride ?? prev.preferences.currentWeek;
        return {
          ...prev,
          weeklyAchievements: {
            ...prev.weeklyAchievements,
            [w]: text,
          },
        };
      });
    },
    [mutate]
  );

  const loadSamplePreviewData = useCallback(() => {
    setData((prev) => createOptionalSampleData(prev));
  }, []);

  const resetAllData = useCallback(() => {
    storageAdapter.clear();
    void idbClearState();
    setData(createEmptyStoreData());
  }, []);

  const importStoreJSON = useCallback((json: string) => {
    try {
      const parsed = JSON.parse(json) as FitnessStoreData;
      if (!parsed || typeof parsed !== 'object' || !parsed.preferences) {
        return { ok: false, error: 'Invalid backup JSON structure.' };
      }
      setData({ ...parsed, lastUpdated: new Date().toISOString() });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON file.' };
    }
  }, []);

  const exportStoreJSON = useCallback(() => JSON.stringify(data, null, 2), [data]);
  const exportStoreCSV = useCallback(() => exportStoreToCSV(data), [data]);

  const importStoreCSV = useCallback(
    (csvText: string) => {
      const res = mergeCSVIntoStore(csvText, data);
      if (res.ok && res.data) {
        setData(res.data);
      }
      return { ok: res.ok, importedCount: res.importedCount, error: res.error };
    },
    [data]
  );

  const kpis = useMemo(() => computeDashboardKPIs(data), [data]);
  const achievements = useMemo(() => computeAchievements(data), [data]);
  const recoveryRecommendation = useMemo(() => getRecoveryRecommendation(data), [data]);

  const value = useMemo<FitnessContextValue>(
    () => ({
      data,
      storageBackend,
      isHydrated,
      kpis,
      achievements,
      recoveryRecommendation,
      updatePreferences,
      toggleDaySessionComplete,
      completeSessionWithDuration,
      addGymLog,
      updateGymLog,
      deleteGymLog,
      addCardioLog,
      updateCardioLog,
      deleteCardioLog,
      addOrUpdateRecoveryLog,
      getChecklist,
      updateChecklistMeta,
      toggleChecklistItem,
      updateChecklistItemNote,
      updateChecklistItems,
      toggleRecoveryDrill,
      setWeeklyAchievement,
      loadSamplePreviewData,
      resetAllData,
      importStoreJSON,
      exportStoreJSON,
      exportStoreCSV,
      importStoreCSV,
    }),
    [
      data,
      storageBackend,
      isHydrated,
      kpis,
      achievements,
      recoveryRecommendation,
      updatePreferences,
      toggleDaySessionComplete,
      completeSessionWithDuration,
      addGymLog,
      updateGymLog,
      deleteGymLog,
      addCardioLog,
      updateCardioLog,
      deleteCardioLog,
      addOrUpdateRecoveryLog,
      getChecklist,
      updateChecklistMeta,
      toggleChecklistItem,
      updateChecklistItemNote,
      updateChecklistItems,
      toggleRecoveryDrill,
      setWeeklyAchievement,
      loadSamplePreviewData,
      resetAllData,
      importStoreJSON,
      exportStoreJSON,
      exportStoreCSV,
      importStoreCSV,
    ]
  );

  return <FitnessContext.Provider value={value}>{children}</FitnessContext.Provider>;
};

export function useFitnessStore(): FitnessContextValue {
  const ctx = useContext(FitnessContext);
  if (!ctx) throw new Error('useFitnessStore must be used inside FitnessProvider');
  return ctx;
}
