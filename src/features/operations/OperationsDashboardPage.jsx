import { OPS_SLUG_TO_TAB, OPS_TAB_TO_SLUG } from './operationsRoutes.js';
import { useState } from 'react';
import { Drawer } from '../../components/ui/Modal.jsx';
import { Menu } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';

import { useSimulation } from "../../context/useSimulation.js";
import { SimulationProvider } from "../../context/SimulationContext.jsx";
import { OpsTopBar } from '../../components/shell/OpsTopBar.jsx';
import { OpsSidebar } from '../../components/shell/OpsSidebar.jsx';
import { TabTransition } from '../../components/ui/Motion.jsx';

// Pages
import { OperationsOverviewPage } from './OperationsOverviewPage.jsx';
import { LiveOperationsPage } from './LiveOperationsPage.jsx';
import { TrainMonitoringPage } from './TrainMonitoringPage.jsx';
import { TrainDetailPage } from './TrainDetailPage.jsx';
import { TrainTimelinePage } from './TrainTimelinePage.jsx';
import { StationOperationsPage } from './StationOperationsPage.jsx';
import { TrackNetworkPage } from './TrackNetworkPage.jsx';
import { DispatchCenterPage } from './DispatchCenterPage.jsx';
import { ConflictManagementPage } from './ConflictManagementPage.jsx';
import { DelayOperationsPage } from './DelayOperationsPage.jsx';
import { SimulationControlPage } from './SimulationControlPage.jsx';
import { SnapshotsPage } from './SnapshotsPage.jsx';
import { SimulationReplayPage } from './SimulationReplayPage.jsx';
import { EventExplorerPage } from './EventExplorerPage.jsx';
import { GenerationDashboardPage } from './GenerationDashboardPage.jsx';
import { GenerationPreviewPage } from './GenerationPreviewPage.jsx';
import { GenerationHistoryPage } from './GenerationHistoryPage.jsx';
import { AIControlCenterPage } from './AIControlCenterPage.jsx';
import { AIDecisionDetailsPage } from './AIDecisionDetailsPage.jsx';
import { AISafetyPage } from './AISafetyPage.jsx';
import { AnalyticsDashboardPage } from './AnalyticsDashboardPage.jsx';
import { TelemetryPage } from './TelemetryPage.jsx';
import { SystemHealthPage } from './SystemHealthPage.jsx';
import { AuditLogsPage } from './AuditLogsPage.jsx';


const OperationsWorkspace = () => {
  const [navigationOpen, setNavigationOpen] = useState(false);
  const { tabSlug } = useParams();
  const navigate = useNavigate();
  const { setSelectedTrain } = useSimulation();

  // Resolve current active tab from route param or fallback to OVERVIEW
  const activeTab = (tabSlug && OPS_SLUG_TO_TAB[tabSlug.toLowerCase()]) || 'OVERVIEW';

  const handleSelectTab = (tabId) => {
    const slug = OPS_TAB_TO_SLUG[tabId] || 'overview';
    navigate(`/operations/${slug}`);
    setNavigationOpen(false);
  };

  const handleSelectTrain = (train) => {
    setSelectedTrain(train);
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col font-sans">
      {/* Mission Control Top Bar */}
<a href="#ops-content" className="rc-skip-link">Skip to workspace</a>
      <OpsTopBar />
      <button type="button" onClick={() => setNavigationOpen(true)} className="lg:hidden flex items-center gap-2 p-4 text-sm border-b border-[var(--border)] text-[var(--muted-foreground)]"><Menu size={18} /> Browse operations</button>
      <Drawer isOpen={navigationOpen} onClose={() => setNavigationOpen(false)} title="Operations workspaces" position="left"><OpsSidebar activeTab={activeTab} onSelectTab={handleSelectTab} /></Drawer>

      {/* Main Operations Work Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Operations Categorized Sidebar */}
        <div className="hidden lg:block"><OpsSidebar activeTab={activeTab} onSelectTab={handleSelectTab} /></div>

        {/* Dynamic Center Work Area */}
        <main id="ops-content" tabIndex={-1} className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-[1600px] w-full mx-auto">
          <TabTransition motionKey={activeTab}>
          {activeTab === 'OVERVIEW' && (
            <OperationsOverviewPage onNavigateTab={handleSelectTab} onSelectTrain={handleSelectTrain} />
          )}
          {activeTab === 'LIVE_OPS' && (
            <LiveOperationsPage onNavigateTab={handleSelectTab} />
          )}
          {activeTab === 'TRAINS' && (
            <TrainMonitoringPage onNavigateTab={handleSelectTab} onSelectTrain={handleSelectTrain} />
          )}
          {activeTab === 'TRAIN_DETAIL' && (
            <TrainDetailPage onNavigateTab={handleSelectTab} />
          )}
          {activeTab === 'TRAIN_TIMELINE' && (
            <TrainTimelinePage onNavigateTab={handleSelectTab} />
          )}
          {activeTab === 'STATIONS' && (
            <StationOperationsPage onNavigateTab={handleSelectTab} onSelectTrain={handleSelectTrain} />
          )}
          {activeTab === 'TRACKS' && (
            <TrackNetworkPage onNavigateTab={handleSelectTab} onSelectTrain={handleSelectTrain} />
          )}
          {activeTab === 'DISPATCH_CENTER' && (
            <DispatchCenterPage onNavigateTab={handleSelectTab} onSelectTrain={handleSelectTrain} />
          )}
          {activeTab === 'CONFLICTS' && (
            <ConflictManagementPage onNavigateTab={handleSelectTab} />
          )}
          {activeTab === 'DELAYS' && (
            <DelayOperationsPage onNavigateTab={handleSelectTab} onSelectTrain={handleSelectTrain} />
          )}
          {activeTab === 'SIM_CONTROL' && (
            <SimulationControlPage onNavigateTab={handleSelectTab} />
          )}
          {activeTab === 'SNAPSHOTS' && (
            <SnapshotsPage onNavigateTab={handleSelectTab} />
          )}
          {activeTab === 'REPLAY' && (
            <SimulationReplayPage onNavigateTab={handleSelectTab} />
          )}
          {activeTab === 'EVENT_EXPLORER' && (
            <EventExplorerPage onNavigateTab={handleSelectTab} />
          )}
          {activeTab === 'GENERATION_DASHBOARD' && (
            <GenerationDashboardPage onNavigateTab={handleSelectTab} />
          )}
          {activeTab === 'GENERATION_PREVIEW' && (
            <GenerationPreviewPage onNavigateTab={handleSelectTab} />
          )}
          {activeTab === 'GENERATION_HISTORY' && (
            <GenerationHistoryPage onNavigateTab={handleSelectTab} />
          )}
          {activeTab === 'AI_OPS' && (
            <AIControlCenterPage onNavigateTab={handleSelectTab} />
          )}
          {activeTab === 'AI_DECISIONS' && (
            <AIDecisionDetailsPage onNavigateTab={handleSelectTab} />
          )}
          {activeTab === 'AI_SAFETY' && (
            <AISafetyPage onNavigateTab={handleSelectTab} />
          )}
          {activeTab === 'ANALYTICS_OTP' && (
            <AnalyticsDashboardPage onNavigateTab={handleSelectTab} />
          )}
          {activeTab === 'TELEMETRY' && (
            <TelemetryPage onNavigateTab={handleSelectTab} />
          )}
          {activeTab === 'SYSTEM_HEALTH' && (
            <SystemHealthPage onNavigateTab={handleSelectTab} />
          )}
          {activeTab === 'AUDIT_LOGS' && (
            <AuditLogsPage onNavigateTab={handleSelectTab} />
          )}
          </TabTransition>
        </main>
      </div>
    </div>
  );
};

export function OperationsDashboardPage() {
  return <SimulationProvider><OperationsWorkspace /></SimulationProvider>;
}
export default OperationsDashboardPage;
