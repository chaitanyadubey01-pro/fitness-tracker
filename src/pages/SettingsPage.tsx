import React, { useRef, useState } from 'react';
import {
  Cloud,
  Database,
  Download,
  FileSpreadsheet,
  RotateCcw,
  Save,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useFitnessStore } from '../hooks/useFitnessStore';
import { WORKBOOK_SHEETS_CATALOG, WORKBOOK_SOURCE_FILE } from '../data/workbookData';

export const SettingsPage: React.FC = () => {
  const {
    data,
    storageBackend,
    updatePreferences,
    loadSamplePreviewData,
    resetAllData,
    exportStoreJSON,
    importStoreJSON,
    exportStoreCSV,
    importStoreCSV,
  } = useFitnessStore();

  const [name, setName] = useState(data.preferences.athleteName);
  const [cloudUrl, setCloudUrl] = useState(data.preferences.cloudSyncPlaceholderUrl);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const jsonFileRef = useRef<HTMLInputElement>(null);
  const csvFileRef = useRef<HTMLInputElement>(null);

  const flash = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updatePreferences({
      athleteName: name.trim() || 'Athlete',
      cloudSyncPlaceholderUrl: cloudUrl.trim(),
    });
    flash('Preferences saved persistently.');
  };

  const downloadBlob = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    downloadBlob(
      exportStoreJSON(),
      `fitness-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`,
      'application/json'
    );
    flash('JSON backup exported successfully.');
  };

  const handleExportCSV = () => {
    downloadBlob(
      exportStoreCSV(),
      `fitness-tracker-history-${new Date().toISOString().slice(0, 10)}.csv`,
      'text/csv;charset=utf-8'
    );
    flash('Workout history exported as CSV.');
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = importStoreJSON(String(reader.result ?? ''));
      if (result.ok) flash('JSON backup restored successfully.');
      else flash(result.error ?? 'Failed to import JSON.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = importStoreCSV(String(reader.result ?? ''));
      if (result.ok) flash(`Imported ${result.importedCount ?? 0} workout records from CSV.`);
      else flash(result.error ?? 'Failed to import CSV.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {statusMsg && (
        <div className="rounded-xl border border-[#10F5A0]/35 bg-[#10F5A0]/12 px-4 py-3 text-xs font-semibold text-[#10F5A0]">
          {statusMsg}
        </div>
      )}

      {/* Profile & Program Preferences */}
      <form onSubmit={handleSaveProfile} className="glass-panel space-y-5 rounded-2xl p-6">
        <div>
          <h2 className="font-display text-lg font-bold text-white">Profile &amp; Units</h2>
          <p className="text-xs text-slate-400">
            Customize your display preferences and active program week
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-300">Athlete Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-300">Active Week</span>
            <select
              value={data.preferences.currentWeek}
              onChange={(e) => updatePreferences({ currentWeek: Number(e.target.value) })}
              className="input-field"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((w) => (
                <option key={w} value={w}>
                  Week {w} {[4, 8, 12].includes(w) ? '(Deload)' : ''}
                </option>
              ))}
            </select>
          </label>

          <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5">
            <span className="block text-xs font-medium text-slate-300">Weight Unit</span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(['kg', 'lb'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => updatePreferences({ weightUnit: u })}
                  className={`rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                    data.preferences.weightUnit === u
                      ? 'bg-[#2F80FF] text-white'
                      : 'bg-white/[0.05] text-slate-400 hover:text-white'
                  }`}
                >
                  {u.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5">
            <span className="block text-xs font-medium text-slate-300">Distance Unit</span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(['km', 'mi'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => updatePreferences({ distanceUnit: u })}
                  className={`rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                    data.preferences.distanceUnit === u
                      ? 'bg-[#2F80FF] text-white'
                      : 'bg-white/[0.05] text-slate-400 hover:text-white'
                  }`}
                >
                  {u.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Supabase-ready architecture note */}
        <div className="rounded-2xl border border-[#2F80FF]/25 bg-[#2F80FF]/[0.05] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#7CB5FF]">
            <Cloud className="h-4 w-4" />
            <span>Future Supabase Cloud Sync (Repository Pattern Ready)</span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Active local engine:{' '}
            <strong className="text-[#10F5A0]">
              {storageBackend === 'indexeddb' ? 'IndexedDB (with localStorage mirror)' : 'localStorage fallback'}
            </strong>
            . Data persists across refreshes, navigation, and browser restarts. Swap the adapter in{' '}
            <code className="text-slate-200">src/utilities/indexedDb.ts</code> /{' '}
            <code className="text-slate-200">storage.ts</code> to connect Supabase later.
          </p>
          <input
            type="url"
            placeholder="https://your-project.supabase.co (optional placeholder)"
            value={cloudUrl}
            onChange={(e) => setCloudUrl(e.target.value)}
            className="input-field mt-3"
          />
        </div>

        <button type="submit" className="btn-primary">
          <Save className="h-4 w-4" />
          Save Preferences
        </button>
      </form>

      {/* Data Persistence, Export & Import (JSON + CSV) */}
      <div className="glass-panel space-y-4 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-[#10F5A0]" />
            <h3 className="font-display text-base font-bold text-white">
              Storage, Backup &amp; Export
            </h3>
          </div>
          <span className="rounded-full border border-[#10F5A0]/30 bg-[#10F5A0]/12 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#10F5A0]">
            {storageBackend === 'indexeddb' ? 'IndexedDB Active' : 'LocalStorage Active'}
          </span>
        </div>

        <p className="text-xs text-slate-400">
          Stored records: <strong className="text-white">{data.completedSessions.length}</strong> sessions ·{' '}
          <strong className="text-white">{data.gymLogs.length}</strong> gym logs ·{' '}
          <strong className="text-white">{data.cardioLogs.length}</strong> cardio logs ·{' '}
          <strong className="text-white">{data.recoveryLogs.length}</strong> recovery logs
        </p>

        <div className="flex flex-wrap gap-2.5">
          <button onClick={handleExportJSON} className="btn-secondary">
            <Download className="h-4 w-4 text-[#5DA3FF]" />
            Export JSON
          </button>
          <button onClick={handleExportCSV} className="btn-secondary">
            <Download className="h-4 w-4 text-[#10F5A0]" />
            Export CSV
          </button>

          <button onClick={() => jsonFileRef.current?.click()} className="btn-secondary">
            <Upload className="h-4 w-4 text-[#5DA3FF]" />
            Import JSON
          </button>
          <input
            ref={jsonFileRef}
            type="file"
            accept="application/json"
            onChange={handleImportJSON}
            className="hidden"
          />

          <button onClick={() => csvFileRef.current?.click()} className="btn-secondary">
            <Upload className="h-4 w-4 text-[#10F5A0]" />
            Import CSV
          </button>
          <input
            ref={csvFileRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleImportCSV}
            className="hidden"
          />

          <button
            onClick={() => {
              loadSamplePreviewData();
              flash('Optional sample preview logs loaded. Clear anytime with Reset All Data.');
            }}
            className="btn-secondary"
          >
            <ShieldCheck className="h-4 w-4 text-amber-300" />
            Load Sample Preview
          </button>

          <button
            onClick={() => {
              resetAllData();
              flash('All IndexedDB & localStorage data cleared.');
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-sm font-medium text-rose-300 transition-colors hover:bg-rose-500/20"
          >
            <RotateCcw className="h-4 w-4" />
            Reset All Data
          </button>
        </div>
      </div>

      {/* Imported 10-Worksheet Excel Source Catalog */}
      <div className="glass-panel space-y-4 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-[#5DA3FF]" />
            <div>
              <h3 className="font-display text-base font-bold text-white">
                Imported Workbook Database (10 / 10 Sheets)
              </h3>
              <p className="text-xs text-slate-400">
                Primary source of truth: <code className="text-slate-200">{WORKBOOK_SOURCE_FILE}</code>
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[#10F5A0]/30 bg-[#10F5A0]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#10F5A0]">
            Structured &amp; Connected
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {WORKBOOK_SHEETS_CATALOG.map((sheet) => (
            <div
              key={sheet.index}
              className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">{sheet.sheetName}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">{sheet.description}</p>
              </div>
              <span className="shrink-0 rounded-md bg-[#2F80FF]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#7CB5FF]">
                {sheet.recordCount} items
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
