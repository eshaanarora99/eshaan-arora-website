import React from 'react';
import { RetomaProvider, useRetoma } from './context/RetomaContext';
import { AppShell } from './components/AppShell';
import { TodayView } from './views/TodayView';
import { PracticeHubView } from './views/PracticeHubView';
import { ConversationView } from './views/ConversationView';
import { LibraryView } from './views/LibraryView';
import { ProgressView } from './views/ProgressView';

const ActiveRouteView: React.FC = () => {
  const { ready, loadError, activeTab } = useRetoma();

  if (loadError) {
    return (
      <div className="max-w-lg mx-auto mt-16 retoma-card p-6 space-y-2">
        <h1 className="text-2xl font-semibold">Unable to load Retoma</h1>
        <p className="text-sm text-[var(--ink-muted)]">{loadError}</p>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="max-w-lg mx-auto mt-20 text-center space-y-2">
        <div className="font-editorial text-2xl font-semibold">Retoma</div>
        <p className="text-sm text-[var(--ink-muted)]">
          Loading local learner model and Spanish curriculum…
        </p>
      </div>
    );
  }

  return (
    <AppShell>
      {activeTab === 'today' && <TodayView />}
      {activeTab === 'practice' && <PracticeHubView />}
      {activeTab === 'conversation' && <ConversationView />}
      {activeTab === 'library' && <LibraryView />}
      {activeTab === 'progress' && <ProgressView />}
    </AppShell>
  );
};

export const App: React.FC = () => (
  <RetomaProvider>
    <ActiveRouteView />
  </RetomaProvider>
);

export default App;
