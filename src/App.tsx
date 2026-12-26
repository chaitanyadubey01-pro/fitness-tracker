import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useFitnessStore } from './hooks/useFitnessStore';
import { DayOfWeek, GymRoutineId, NavPageId } from './types/fitness';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { WorkoutTimer } from './components/WorkoutTimer';
import { DashboardPage } from './pages/DashboardPage';
import { WeeklyPlannerPage } from './pages/WeeklyPlannerPage';
import { GymWorkoutsPage } from './pages/GymWorkoutsPage';
import { OutdoorCardioPage } from './pages/OutdoorCardioPage';
import { MuscleExplorerPage } from './pages/MuscleExplorerPage';
import { DailyTrackerPage } from './pages/DailyTrackerPage';
import { ProgressAnalyticsPage } from './pages/ProgressAnalyticsPage';
import { Program12WeekPage } from './pages/Program12WeekPage';
import { WarmupRecoveryPage } from './pages/WarmupRecoveryPage';
import { SettingsPage } from './pages/SettingsPage';
import { cn } from './utilities/cn';

export function App() {
  const { data, kpis } = useFitnessStore();
  const [activePage, setActivePage] = useState<NavPageId>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Contextual navigation payloads
  const [navDay, setNavDay] = useState<DayOfWeek | undefined>(undefined);
  const [navMuscleId, setNavMuscleId] = useState<string | undefined>(undefined);
  const [navGymTab, setNavGymTab] = useState<GymRoutineId>('A');

  // Floating workout timer drawer
  const [timerOpen, setTimerOpen] = useState(false);
  const [timerInitialSeconds, setTimerInitialSeconds] = useState(90);
  const [timerTitle, setTimerTitle] = useState('Workout Timer');

  const handleNavigate = (
    page: NavPageId,
    options?: { day?: DayOfWeek; muscleId?: string; gymTab?: GymRoutineId }
  ) => {
    if (options?.day) setNavDay(options.day);
    if (options?.muscleId) setNavMuscleId(options.muscleId);
    if (options?.gymTab) setNavGymTab(options.gymTab);
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartTimer = (seconds: number, title: string) => {
    setTimerInitialSeconds(seconds);
    setTimerTitle(title);
    setTimerOpen(true);
  };

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage onNavigate={handleNavigate} />;
      case 'weekly-planner':
        return <WeeklyPlannerPage onNavigate={handleNavigate} />;
      case 'gym-workouts':
        return (
          <GymWorkoutsPage
            key={navGymTab}
            initialTab={navGymTab}
            onStartRest={handleStartTimer}
            onNavigate={handleNavigate}
          />
        );
      case 'outdoor-cardio':
        return <OutdoorCardioPage key={navDay ?? 'default'} initialDay={navDay} />;
      case 'muscle-explorer':
        return (
          <MuscleExplorerPage
            key={navMuscleId ?? 'default'}
            initialMuscleId={navMuscleId}
            onStartRest={handleStartTimer}
          />
        );
      case 'daily-tracker':
        return (
          <DailyTrackerPage
            key={navDay ?? 'default'}
            initialDay={navDay}
            onStartRest={handleStartTimer}
            onNavigate={handleNavigate}
          />
        );
      case 'progress-analytics':
        return <ProgressAnalyticsPage />;
      case 'program-12-week':
        return <Program12WeekPage />;
      case 'warmup-recovery':
        return <WarmupRecoveryPage onStartTimer={handleStartTimer} />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-white">
      <Sidebar
        activePage={activePage}
        onSelectPage={(page) => handleNavigate(page)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        currentWeek={data.preferences.currentWeek}
        consistencyPct={kpis.weeklyConsistencyPct}
      />

      <div
        className={cn(
          'flex min-h-screen min-w-0 flex-col overflow-x-clip transition-all duration-200',
          sidebarCollapsed ? 'lg:pl-[76px]' : 'lg:pl-[252px]'
        )}
      >
        <Topbar
          activePage={activePage}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenTimer={() => setTimerOpen((v) => !v)}
          currentWeek={data.preferences.currentWeek}
          streakDays={kpis.streakDays}
          isDemoDataActive={data.isDemoDataActive}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Floating Workout Timer Overlay */}
      <AnimatePresence>
        {timerOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-4 right-4 z-40 w-[332px] max-w-[calc(100vw-2rem)] shadow-2xl"
          >
            <WorkoutTimer
              key={`${timerTitle}-${timerInitialSeconds}`}
              initialSeconds={timerInitialSeconds}
              title={timerTitle}
              onClose={() => setTimerOpen(false)}
              compact
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
