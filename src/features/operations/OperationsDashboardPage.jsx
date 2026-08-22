import React, { useState } from 'react';
import { useUI } from '../../context/UIContext.jsx';
import { useSimulation } from '../../context/SimulationContext.jsx';
import { OpsTopBar } from '../../components/shell/OpsTopBar.jsx';
import { OpsSidebar } from '../../components/shell/OpsSidebar.jsx';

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

export const OperationsDashboardPage = () => {
  const [activeTab, setActiveTab] = useState('OVERVIEW');
  const { setSelectedTrain } = useSimulation();

  const handleSelectTrain = (train) => {
    setSelectedTrain(train);
  };

  return (
    <div className="min-h-screen bg-[#060B13] text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Mission Control Top Bar */}
      <OpsTopBar />

      {/* Main Operations Work Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Operations Categorized Sidebar */}
        <OpsSidebar activeTab={activeTab} onSelectTab={setActiveTab} />

        {/* Dynamic Center Work Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-[1600px] w-full mx-auto">
          {activeTab === 'OVERVIEW' && (
            <OperationsOverviewPage onNavigateTab={setActiveTab} onSelectTrain={handleSelectTrain} />
          )}
          {activeTab === 'LIVE_OPS' && (
            <LiveOperationsPage onNavigateTab={setActiveTab} />
          )}
          {activeTab === 'TRAINS' && (
            <TrainMonitoringPage onNavigateTab={setActiveTab} onSelectTrain={handleSelectTrain} />
          )}
          {activeTab === 'TRAIN_DETAIL' && (
            <TrainDetailPage onNavigateTab={setActiveTab} />
          )}
          {activeTab === 'TRAIN_TIMELINE' && (
            <TrainTimelinePage onNavigateTab={setActiveTab} />
          )}
          {activeTab === 'STATIONS' && (
            <StationOperationsPage onNavigateTab={setActiveTab} onSelectTrain={handleSelectTrain} />
          )}
          {activeTab === 'TRACKS' && (
            <TrackNetworkPage onNavigateTab={setActiveTab} onSelectTrain={handleSelectTrain} />
          )}
          {activeTab === 'DISPATCH_CENTER' && (
            <DispatchCenterPage onNavigateTab={setActiveTab} onSelectTrain={handleSelectTrain} />
          )}
          {activeTab === 'CONFLICTS' && (
            <ConflictManagementPage onNavigateTab={setActiveTab} />
          )}
          {activeTab === 'DELAYS' && (
            <DelayOperationsPage onNavigateTab={setActiveTab} onSelectTrain={handleSelectTrain} />
          )}
          {activeTab === 'SIM_CONTROL' && (
            <SimulationControlPage onNavigateTab={setActiveTab} />
          )}
          {activeTab === 'SNAPSHOTS' && (
            <SnapshotsPage onNavigateTab={setActiveTab} />
          )}
          {activeTab === 'REPLAY' && (
            <SimulationReplayPage onNavigateTab={setActiveTab} />
          )}
          {activeTab === 'EVENT_EXPLORER' && (
            <EventExplorerPage onNavigateTab={setActiveTab} />
          )}
          {activeTab === 'GENERATION_DASHBOARD' && (
            <GenerationDashboardPage onNavigateTab={setActiveTab} />
          )}
          {activeTab === 'GENERATION_PREVIEW' && (
            <GenerationPreviewPage onNavigateTab={setActiveTab} />
          )}
          {activeTab === 'GENERATION_HISTORY' && (
            <GenerationHistoryPage onNavigateTab={setActiveTab} />
          )}
          {activeTab === 'AI_OPS' && (
            <AIControlCenterPage onNavigateTab={setActiveTab} />
          )}
          {activeTab === 'AI_DECISIONS' && (
            <AIDecisionDetailsPage onNavigateTab={setActiveTab} />
          )}
          {activeTab === 'AI_SAFETY' && (
            <AISafetyPage onNavigateTab={setActiveTab} />
          )}
          {activeTab === 'ANALYTICS_OTP' && (
            <AnalyticsDashboardPage onNavigateTab={setActiveTab} />
          )}
          {activeTab === 'TELEMETRY' && (
            <TelemetryPage onNavigateTab={setActiveTab} />
          )}
          {activeTab === 'SYSTEM_HEALTH' && (
            <SystemHealthPage onNavigateTab={setActiveTab} />
          )}
          {activeTab === 'AUDIT_LOGS' && (
            <AuditLogsPage onNavigateTab={setActiveTab} />
          )}
        </main>
      </div>
    </div>
  );
};

export default OperationsDashboardPage;
