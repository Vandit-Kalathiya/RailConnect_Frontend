import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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

export const OPS_SLUG_TO_TAB = {
  overview: 'OVERVIEW',
  live: 'LIVE_OPS',
  'live-ops': 'LIVE_OPS',
  trains: 'TRAINS',
  'train-detail': 'TRAIN_DETAIL',
  timeline: 'TRAIN_TIMELINE',
  stations: 'STATIONS',
  tracks: 'TRACKS',
  dispatch: 'DISPATCH_CENTER',
  conflicts: 'CONFLICTS',
  delays: 'DELAYS',
  'sim-control': 'SIM_CONTROL',
  snapshots: 'SNAPSHOTS',
  replay: 'REPLAY',
  events: 'EVENT_EXPLORER',
  generator: 'GENERATION_DASHBOARD',
  'generator-preview': 'GENERATION_PREVIEW',
  'generator-history': 'GENERATION_HISTORY',
  'ai-ops': 'AI_OPS',
  'ai-decisions': 'AI_DECISIONS',
  'ai-safety': 'AI_SAFETY',
  analytics: 'ANALYTICS_OTP',
  telemetry: 'TELEMETRY',
  health: 'SYSTEM_HEALTH',
  'system-health': 'SYSTEM_HEALTH',
  'audit-logs': 'AUDIT_LOGS'
};

export const OPS_TAB_TO_SLUG = {
  OVERVIEW: 'overview',
  LIVE_OPS: 'live',
  TRAINS: 'trains',
  TRAIN_DETAIL: 'train-detail',
  TRAIN_TIMELINE: 'timeline',
  STATIONS: 'stations',
  TRACKS: 'tracks',
  DISPATCH_CENTER: 'dispatch',
  CONFLICTS: 'conflicts',
  DELAYS: 'delays',
  SIM_CONTROL: 'sim-control',
  SNAPSHOTS: 'snapshots',
  REPLAY: 'replay',
  EVENT_EXPLORER: 'events',
  GENERATION_DASHBOARD: 'generator',
  GENERATION_PREVIEW: 'generator-preview',
  GENERATION_HISTORY: 'generator-history',
  AI_OPS: 'ai-ops',
  AI_DECISIONS: 'ai-decisions',
  AI_SAFETY: 'ai-safety',
  ANALYTICS_OTP: 'analytics',
  TELEMETRY: 'telemetry',
  SYSTEM_HEALTH: 'health',
  AUDIT_LOGS: 'audit-logs'
};

export const OperationsDashboardPage = () => {
  const { tabSlug } = useParams();
  const navigate = useNavigate();
  const { setSelectedTrain } = useSimulation();

  // Resolve current active tab from route param or fallback to OVERVIEW
  const activeTab = (tabSlug && OPS_SLUG_TO_TAB[tabSlug.toLowerCase()]) || 'OVERVIEW';

  const handleSelectTab = (tabId) => {
    const slug = OPS_TAB_TO_SLUG[tabId] || 'overview';
    navigate(`/operations/${slug}`);
  };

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
        <OpsSidebar activeTab={activeTab} onSelectTab={handleSelectTab} />

        {/* Dynamic Center Work Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-[1600px] w-full mx-auto">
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
        </main>
      </div>
    </div>
  );
};

export default OperationsDashboardPage;
