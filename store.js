// Local-first reactive store backed by localStorage

import { createSeedState, createFreshState, getExerciseById, isoDate } from './data.js?v=5';

const STORAGE_KEY = 'kinetic_fitness_state_v1';
const KG_TO_LB = 2.20462;

let state = loadState();
const listeners = new Set();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
      return createSeedState();
    }
    return {
      ...createSeedState(),
      ...parsed,
      profile: {
        ...createSeedState().profile,
        ...parsed.profile,
        goals: {
          ...createSeedState().profile.goals,
          ...(parsed.profile?.goals || {}),
        },
      },
    };
  } catch {
    return createSeedState();
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors silently
  }
}

function notify() {
  persist();
  listeners.forEach((fn) => fn(state));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getState() {
  return state;
}

export function updateState(mutator) {
  mutator(state);
  notify();
}

export function resetDemoData() {
  state = createSeedState();
  notify();
}

export function completeSignUp(profileUpdates, { startFresh = false } = {}) {
  if (startFresh) {
    state = createFreshState({ ...profileUpdates, onboarded: true });
  } else {
    state = {
      ...state,
      profile: {
        ...state.profile,
        ...profileUpdates,
        onboarded: true,
        goals: {
          ...state.profile.goals,
          ...(profileUpdates.goals || {}),
        },
      },
    };
  }
  notify();
}

export function replaceState(newState) {
  if (!newState || typeof newState !== 'object' || !Array.isArray(newState.history)) {
    throw new Error('Invalid backup file format.');
  }
  const base = createSeedState();
  state = {
    ...base,
    ...newState,
    profile: {
      ...base.profile,
      ...(newState.profile || {}),
      goals: {
        ...base.profile.goals,
        ...(newState.profile?.goals || {}),
      },
    },
  };
  notify();
}

// Unit helpers
export function displayWeight(weightKg, unit = state.profile.unit) {
  if (!weightKg) return 0;
  if (unit === 'lb') return Math.round(weightKg * KG_TO_LB * 2) / 2;
  return Math.round(weightKg * 10) / 10;
}

export function inputToKg(value, unit = state.profile.unit) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  if (unit === 'lb') return Math.round((num / KG_TO_LB) * 100) / 100;
  return Math.round(num * 100) / 100;
}

export function formatWeight(weightKg, unit = state.profile.unit) {
  if (!weightKg || weightKg <= 0) return 'BW';
  const val = displayWeight(weightKg, unit);
  return `${Number.isInteger(val) ? val : val.toFixed(1)} ${unit}`;
}

export function formatVolume(volumeKg, unit = state.profile.unit) {
  const val = unit === 'lb' ? Math.round(volumeKg * KG_TO_LB) : Math.round(volumeKg);
  return `${val.toLocaleString()} ${unit}`;
}

// Workout calculations
export function calcWorkoutVolumeKg(workout) {
  if (!workout?.exercises) return 0;
  return workout.exercises.reduce((sum, entry) => {
    const setsSum = (entry.sets || []).reduce((s, set) => {
      if (!set.done) return s;
      const w = Number(set.weightKg) || 0;
      const r = Number(set.reps) || 0;
      return s + w * r;
    }, 0);
    return sum + setsSum;
  }, 0);
}

export function calcCompletedSets(workout) {
  if (!workout?.exercises) return 0;
  return workout.exercises.reduce(
    (sum, entry) => sum + (entry.sets || []).filter((s) => s.done).length,
    0,
  );
}

export function calcTotalSets(workout) {
  if (!workout?.exercises) return 0;
  return workout.exercises.reduce((sum, entry) => sum + (entry.sets || []).length, 0);
}

export function estimateCalories(durationMin, completedSets, intensityMultiplier = 1) {
  const base = durationMin * 5.8 + completedSets * 4.5;
  return Math.max(20, Math.round(base * intensityMultiplier));
}

export function getTodayHydration() {
  const key = isoDate();
  return state.hydration?.[key] || 0;
}

export function addHydration(amountMl) {
  const key = isoDate();
  updateState((s) => {
    if (!s.hydration) s.hydration = {};
    s.hydration[key] = Math.max(0, (s.hydration[key] || 0) + amountMl);
  });
}

export function getTodayStats() {
  const today = isoDate();
  const todaysWorkouts = state.history.filter((w) => isoDate(new Date(w.startedAt)) === today);
  const minutes = todaysWorkouts.reduce((sum, w) => sum + (Number(w.durationMin) || 0), 0);
  const calories = todaysWorkouts.reduce((sum, w) => sum + (Number(w.calories) || 0), 0);
  const waterMl = getTodayHydration();
  return {
    workouts: todaysWorkouts.length,
    minutes,
    calories,
    waterMl,
  };
}

export function getCurrentWeekWorkouts() {
  const now = new Date();
  const dayOfWeek = (now.getDay() + 6) % 7; // Monday = 0
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() - dayOfWeek);
  return state.history.filter((w) => new Date(w.startedAt) >= monday);
}

export function getStreakDays() {
  const dates = new Set(state.history.map((w) => isoDate(new Date(w.startedAt))));
  if (!dates.size) return 0;
  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);
  // Allow streak to remain alive if user hasn't logged today yet but logged yesterday
  if (!dates.has(isoDate(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  while (dates.has(isoDate(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function getExercisePR(exerciseId) {
  let maxWeightKg = 0;
  let maxRepsAtMaxWeight = 0;
  let bestReps = 0;
  let totalSessions = 0;

  for (const w of state.history) {
    const entry = (w.exercises || []).find((ex) => ex.exerciseId === exerciseId);
    if (!entry) continue;
    totalSessions += 1;
    for (const set of entry.sets || []) {
      if (!set.done) continue;
      const weight = Number(set.weightKg) || 0;
      const reps = Number(set.reps) || 0;
      if (reps > bestReps) bestReps = reps;
      if (weight > maxWeightKg || (weight === maxWeightKg && reps > maxRepsAtMaxWeight)) {
        maxWeightKg = weight;
        maxRepsAtMaxWeight = reps;
      }
    }
  }
  return { maxWeightKg, maxRepsAtMaxWeight, bestReps, totalSessions };
}

export function getMuscleBreakdown(historyList = state.history) {
  const counts = {};
  for (const w of historyList) {
    for (const entry of w.exercises || []) {
      const ex = getExerciseById(entry.exerciseId);
      if (!ex) continue;
      const doneCount = (entry.sets || []).filter((s) => s.done).length;
      if (!doneCount) continue;
      counts[ex.muscle] = (counts[ex.muscle] || 0) + doneCount;
    }
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  return Object.entries(counts)
    .map(([muscle, sets]) => ({ muscle, sets, pct: Math.round((sets / total) * 100) }))
    .sort((a, b) => b.sets - a.sets);
}
