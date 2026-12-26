import { FitnessStoreData } from '../types/fitness';

function escapeCsvCell(value: string | number | undefined | null): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Exports all workout history (completed sessions, gym logs, cardio logs, recovery logs)
 * into a single portable CSV document.
 */
export function exportStoreToCSV(data: FitnessStoreData): string {
  const header = [
    'record_type',
    'date',
    'week',
    'day',
    'name_or_exercise',
    'category_or_metric',
    'primary_value',
    'secondary_value',
    'tertiary_value',
    'rating_or_rpe',
    'notes',
  ].join(',');

  const rows: string[] = [header];

  data.completedSessions.forEach((s) => {
    rows.push(
      [
        'session',
        s.date,
        s.weekNumber,
        s.day,
        s.sessionType,
        s.category,
        s.distanceKm ?? '',
        s.durationMin ?? '',
        '',
        '',
        s.notes ?? '',
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  });

  data.gymLogs.forEach((g) => {
    rows.push(
      [
        'gym',
        g.date,
        g.weekNumber,
        '',
        g.exerciseName,
        g.exerciseId,
        g.weightKg,
        g.setsDone,
        g.repsDone,
        g.formRating,
        [g.techniqueNotes, g.improvementNote].filter(Boolean).join(' | '),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  });

  data.cardioLogs.forEach((c) => {
    rows.push(
      [
        'cardio',
        c.date,
        c.weekNumber,
        c.day,
        c.sessionName,
        'outdoor_cardio',
        c.distanceKm,
        c.totalDurationMin,
        `run:${c.runningTimeMin}/walk:${c.walkingTimeMin}`,
        c.avgRpe,
        c.improvementNote,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  });

  data.recoveryLogs.forEach((r) => {
    rows.push(
      [
        'recovery',
        r.date,
        r.weekNumber,
        r.day,
        'Daily Recovery',
        'wellness',
        r.sleepQuality,
        r.muscleSoreness,
        r.energyLevel,
        '',
        r.notes,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  });

  return rows.join('\n');
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

/**
 * Merges an exported CSV workout history file back into the current store.
 */
export function mergeCSVIntoStore(
  csvText: string,
  current: FitnessStoreData
): { ok: boolean; data?: FitnessStoreData; importedCount?: number; error?: string } {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return { ok: false, error: 'CSV file is empty or missing rows.' };
  }

  const header = parseCsvLine(lines[0]);
  if (header[0] !== 'record_type') {
    return { ok: false, error: 'Unrecognized CSV header. Use a CSV exported by FITNESS TRACKER.' };
  }

  const next: FitnessStoreData = {
    ...current,
    completedSessions: [...current.completedSessions],
    gymLogs: [...current.gymLogs],
    cardioLogs: [...current.cardioLogs],
    recoveryLogs: [...current.recoveryLogs],
    lastUpdated: new Date().toISOString(),
  };

  let importedCount = 0;

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const [type, date, weekStr, day, name, cat, v1, v2, v3, rating, notes] = cols;
    const weekNumber = Math.max(1, Math.min(12, parseInt(weekStr, 10) || 1));

    if (type === 'session' && name) {
      next.completedSessions.push({
        id: `csv-s-${Date.now()}-${i}`,
        date,
        weekNumber,
        day: (day || 'Monday') as FitnessStoreData['completedSessions'][number]['day'],
        sessionType: name,
        category: cat === 'gym' ? 'gym' : 'cardio',
        distanceKm: v1 ? parseFloat(v1) : undefined,
        durationMin: v2 ? parseInt(v2, 10) : undefined,
        notes: notes || undefined,
      });
      importedCount++;
    } else if (type === 'gym' && name) {
      next.gymLogs.push({
        id: `csv-g-${Date.now()}-${i}`,
        date,
        weekNumber,
        exerciseName: name,
        exerciseId: cat || 'custom',
        weightKg: parseFloat(v1) || 0,
        setsDone: parseInt(v2, 10) || 1,
        repsDone: v3 || '10',
        formRating: parseInt(rating, 10) || 4,
        techniqueNotes: notes || '',
        improvementNote: '',
      });
      importedCount++;
    } else if (type === 'cardio' && name) {
      const splitMatch = /run:(\d+)\/walk:(\d+)/.exec(v3 || '');
      next.cardioLogs.push({
        id: `csv-c-${Date.now()}-${i}`,
        date,
        weekNumber,
        day: (day || 'Monday') as FitnessStoreData['cardioLogs'][number]['day'],
        sessionName: name,
        distanceKm: parseFloat(v1) || 0,
        totalDurationMin: parseInt(v2, 10) || 0,
        runningTimeMin: splitMatch ? parseInt(splitMatch[1], 10) : 0,
        walkingTimeMin: splitMatch ? parseInt(splitMatch[2], 10) : 0,
        avgRpe: parseFloat(rating) || 5,
        improvementNote: notes || '',
      });
      importedCount++;
    } else if (type === 'recovery') {
      next.recoveryLogs.push({
        id: `csv-r-${Date.now()}-${i}`,
        date,
        weekNumber,
        day: (day || 'Monday') as FitnessStoreData['recoveryLogs'][number]['day'],
        sleepQuality: parseInt(v1, 10) || 3,
        muscleSoreness: parseInt(v2, 10) || 2,
        energyLevel: parseInt(v3, 10) || 3,
        notes: notes || '',
      });
      importedCount++;
    }
  }

  return { ok: true, data: next, importedCount };
}
