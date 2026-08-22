import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { simulationApi } from '../api/simulationApi.js';
import { trainOpsApi } from '../api/trainOpsApi.js';
import { dispatchApi } from '../api/dispatchApi.js';
import { aiCopilotApi } from '../api/aiCopilotApi.js';
import { simulationWs } from '../services/websocket/simulationWs.js';
import { useAuth } from './AuthContext.jsx';

const SimulationContext = createContext(null);

// Standard railway stations on the Ahmedabad - Mumbai Western Railway Corridor
export const CORRIDOR_STATIONS = [
  { code: 'ADI', name: 'Ahmedabad Junction', km: 0, platforms: 12 },
  { code: 'ND', name: 'Nadiad Junction', km: 46, platforms: 5 },
  { code: 'ANND', name: 'Anand Junction', km: 65, platforms: 6 },
  { code: 'BRC', name: 'Vadodara Junction', km: 100, platforms: 8 },
  { code: 'BH', name: 'Bharuch Junction', km: 171, platforms: 5 },
  { code: 'ST', name: 'Surat', km: 230, platforms: 6 },
  { code: 'NVS', name: 'Navsari', km: 260, platforms: 3 },
  { code: 'BL', name: 'Valsad', km: 299, platforms: 5 },
  { code: 'VAPI', name: 'Vapi', km: 325, platforms: 4 },
  { code: 'BVI', name: 'Borivali', km: 463, platforms: 10 },
  { code: 'MMCT', name: 'Mumbai Central', km: 493, platforms: 7 }
];

// Initial seed operations for the corridor
const INITIAL_TRAIN_OPERATIONS = [
  {
    trainOperationId: 'top-12951',
    trainNumber: '12951',
    trainName: 'Mumbai Rajdhani Express',
    trainType: 'RAJDHANI',
    currentPriority: 1,
    state: 'RUNNING',
    sourceStationCode: 'MMCT',
    destinationStationCode: 'ADI',
    currentStationCode: 'BRC',
    nextStationCode: 'ANND',
    currentStationId: 'stn-brc',
    nextStationId: 'stn-annd',
    currentSectionId: 'SEC-BRC-ANND-01',
    currentPlatformId: 'PLT-BRC-02',
    currentPlatformNumber: '2',
    percentThroughSection: 0.42,
    currentSpeedKmh: 128.5,
    delayMinutes: 3,
    scheduledDepartureTime: new Date(Date.now() - 3600000).toISOString(),
    scheduledArrivalTime: new Date(Date.now() + 7200000).toISOString(),
    actualDepartureTime: new Date(Date.now() - 3540000).toISOString(),
    lastUpdated: new Date().toISOString()
  },
  {
    trainOperationId: 'top-12009',
    trainNumber: '12009',
    trainName: 'Mumbai Ahmedabad Shatabdi Express',
    trainType: 'SHATABDI',
    currentPriority: 1,
    state: 'RUNNING',
    sourceStationCode: 'MMCT',
    destinationStationCode: 'ADI',
    currentStationCode: 'ST',
    nextStationCode: 'BH',
    currentStationId: 'stn-st',
    nextStationId: 'stn-bh',
    currentSectionId: 'SEC-ST-BH-02',
    currentPlatformId: 'PLT-ST-01',
    currentPlatformNumber: '1',
    percentThroughSection: 0.68,
    currentSpeedKmh: 115.0,
    delayMinutes: 0,
    scheduledDepartureTime: new Date(Date.now() - 5400000).toISOString(),
    scheduledArrivalTime: new Date(Date.now() + 5400000).toISOString(),
    actualDepartureTime: new Date(Date.now() - 5400000).toISOString(),
    lastUpdated: new Date().toISOString()
  },
  {
    trainOperationId: 'top-22953',
    trainNumber: '22953',
    trainName: 'Gujarat Superfast Express',
    trainType: 'SUPERFAST',
    currentPriority: 3,
    state: 'DELAYED',
    sourceStationCode: 'MMCT',
    destinationStationCode: 'ADI',
    currentStationCode: 'BH',
    nextStationCode: 'BRC',
    currentStationId: 'stn-bh',
    nextStationId: 'stn-brc',
    currentSectionId: 'SEC-BH-BRC-01',
    currentPlatformId: 'PLT-BH-03',
    currentPlatformNumber: '3',
    percentThroughSection: 0.15,
    currentSpeedKmh: 72.0,
    delayMinutes: 14,
    scheduledDepartureTime: new Date(Date.now() - 7200000).toISOString(),
    scheduledArrivalTime: new Date(Date.now() + 3600000).toISOString(),
    actualDepartureTime: new Date(Date.now() - 6360000).toISOString(),
    lastUpdated: new Date().toISOString()
  },
  {
    trainOperationId: 'top-22904',
    trainNumber: '22904',
    trainName: 'Bandra Terminus Superfast Express',
    trainType: 'SUPERFAST',
    currentPriority: 3,
    state: 'HELD',
    sourceStationCode: 'ADI',
    destinationStationCode: 'MMCT',
    currentStationCode: 'ANND',
    nextStationCode: 'ND',
    currentStationId: 'stn-annd',
    nextStationId: 'stn-nd',
    currentSectionId: 'SEC-ANND-ND-01',
    currentPlatformId: 'PLT-ANND-04',
    currentPlatformNumber: '4',
    percentThroughSection: 0.0,
    currentSpeedKmh: 0.0,
    delayMinutes: 8,
    scheduledDepartureTime: new Date(Date.now() - 1800000).toISOString(),
    scheduledArrivalTime: new Date(Date.now() + 9000000).toISOString(),
    actualDepartureTime: new Date(Date.now() - 1320000).toISOString(),
    lastUpdated: new Date().toISOString()
  },
  {
    trainOperationId: 'top-12952',
    trainNumber: '12952',
    trainName: 'New Delhi Mumbai Tejas Rajdhani',
    trainType: 'TEJAS_RAJDHANI',
    currentPriority: 1,
    state: 'APPROACHING_STATION',
    sourceStationCode: 'ADI',
    destinationStationCode: 'MMCT',
    currentStationCode: 'ND',
    nextStationCode: 'ANND',
    currentStationId: 'stn-nd',
    nextStationId: 'stn-annd',
    currentSectionId: 'SEC-ND-ANND-01',
    currentPlatformId: 'PLT-ND-01',
    currentPlatformNumber: '1',
    percentThroughSection: 0.92,
    currentSpeedKmh: 45.0,
    delayMinutes: 2,
    scheduledDepartureTime: new Date(Date.now() - 900000).toISOString(),
    scheduledArrivalTime: new Date(Date.now() + 10800000).toISOString(),
    actualDepartureTime: new Date(Date.now() - 780000).toISOString(),
    lastUpdated: new Date().toISOString()
  },
  {
    trainOperationId: 'top-19016',
    trainNumber: '19016',
    trainName: 'Saurashtra Express',
    trainType: 'EXPRESS',
    currentPriority: 4,
    state: 'RUNNING',
    sourceStationCode: 'ADI',
    destinationStationCode: 'MMCT',
    currentStationCode: 'NVS',
    nextStationCode: 'BL',
    currentStationId: 'stn-nvs',
    nextStationId: 'stn-bl',
    currentSectionId: 'SEC-NVS-BL-01',
    currentPlatformId: 'PLT-NVS-02',
    currentPlatformNumber: '2',
    percentThroughSection: 0.35,
    currentSpeedKmh: 84.0,
    delayMinutes: 6,
    scheduledDepartureTime: new Date(Date.now() - 12600000).toISOString(),
    scheduledArrivalTime: new Date(Date.now() + 5400000).toISOString(),
    actualDepartureTime: new Date(Date.now() - 12240000).toISOString(),
    lastUpdated: new Date().toISOString()
  }
];

const INITIAL_CONFLICTS = [
  {
    conflictId: 'CONF-8910',
    type: 'HEADWAY_VIOLATION',
    severity: 'HIGH',
    description: 'Headway buffer reduced to 82s between Rajdhani 12951 & Freight BL-901',
    affectedResourceId: 'SEC-BRC-ANND-01',
    sectionCode: 'S-104 (Vadodara-Anand Up Main)',
    trainA: { id: 'top-12951', trainNumber: '12951', trainName: 'Mumbai Rajdhani', priority: 1 },
    trainB: { id: 'top-22904', trainNumber: '22904', trainName: 'Bandra Superfast', priority: 3 },
    startTime: new Date(Date.now() - 120000).toISOString(),
    endTime: new Date(Date.now() + 480000).toISOString(),
    status: 'ACTIVE',
    recommendedAction: 'Hold Train 22904 on Loop line at Anand for 4 min to allow Rajdhani 12951 passage'
  },
  {
    conflictId: 'CONF-8911',
    type: 'PLATFORM_OCCUPANCY',
    severity: 'MEDIUM',
    description: 'Platform 3 dwell overlap at Bharuch Junction between Gujarat Express & Local 69112',
    affectedResourceId: 'PLT-BH-03',
    sectionCode: 'Platform 3 @ Bharuch Junction',
    trainA: { id: 'top-22953', trainNumber: '22953', trainName: 'Gujarat Express', priority: 3 },
    trainB: { id: 'top-69112', trainNumber: '69112', trainName: 'Surat MEMU', priority: 5 },
    startTime: new Date(Date.now() + 300000).toISOString(),
    endTime: new Date(Date.now() + 900000).toISOString(),
    status: 'ACTIVE',
    recommendedAction: 'Reassign Surat MEMU to Platform 4'
  }
];

const INITIAL_AI_RECOMMENDATIONS = [
  {
    id: 'AI-REC-401',
    title: 'Hold Train 22904 for 4 min at Anand',
    summary: 'Hold Bandra Superfast 22904 on Platform 4 loop line to clear Vadodara Up track for Rajdhani 12951.',
    severity: 'HIGH',
    mode: 'MANUAL',
    confidence: 0.94,
    affectedTrains: ['22904', '12951'],
    affectedSections: ['SEC-ANND-ND-01', 'Junction J-14'],
    expectedImpact: '+4 min delay on 22904; Prevents 18 min cascading gridlock on Rajdhani 12951',
    evidence: 'Matches historical precedent INC-2025-0812 (96% similarity). Recovered 14m network delay.',
    precedentId: 'INC-2025-0812',
    createdAt: new Date().toISOString(),
    status: 'PENDING'
  },
  {
    id: 'AI-REC-402',
    title: 'Reassign Surat MEMU 69112 to Platform 4 at Bharuch',
    summary: 'Platform 3 at Bharuch is occupied by delayed 22953. Rerouting MEMU to Platform 4 avoids 9 min station congestion.',
    severity: 'MEDIUM',
    mode: 'MANUAL',
    confidence: 0.89,
    affectedTrains: ['69112', '22953'],
    affectedSections: ['PLT-BH-03', 'PLT-BH-04'],
    expectedImpact: 'Zero delay propagation; passenger transfer time +1 min',
    evidence: 'Platform 4 is verified free with interlocking route validated.',
    precedentId: 'INC-2026-0104',
    createdAt: new Date(Date.now() - 180000).toISOString(),
    status: 'PENDING'
  }
];

export const SimulationProvider = ({ children }) => {
  // Active Simulation
  const [activeSimulation, setActiveSimulation] = useState({
    id: 'sim-mumbai-ahmedabad-demo',
    name: 'Mumbai–Ahmedabad Western Corridor High-Density Simulation',
    status: 'RUNNING',
    clockMode: 'REAL_TIME',
    speedFactor: 1.0,
    seed: 42,
    simulationTime: new Date().toISOString()
  });

  const [simulationsList, setSimulationsList] = useState([
    {
      id: 'sim-mumbai-ahmedabad-demo',
      name: 'Mumbai–Ahmedabad Western Corridor High-Density Simulation',
      status: 'RUNNING',
      clockMode: 'REAL_TIME',
      speedFactor: 1.0,
      seed: 42,
      simulationTime: new Date().toISOString()
    },
    {
      id: 'sim-monsoon-contingency',
      name: 'Monsoon Disruption & Flooding Scenario',
      status: 'PAUSED',
      clockMode: 'ACCELERATED',
      speedFactor: 5.0,
      seed: 108,
      simulationTime: new Date().toISOString()
    },
    {
      id: 'sim-high-speed-timetable-eval',
      name: 'Vande Bharat 160km/h Feasibility Run',
      status: 'CREATED',
      clockMode: 'STEPPED',
      speedFactor: 1.0,
      seed: 2026,
      simulationTime: new Date().toISOString()
    }
  ]);

  const [clockTime, setClockTime] = useState(new Date());
  const [speedFactor, setSpeedFactor] = useState(1.0);
  const [simStatus, setSimStatus] = useState('RUNNING'); // RUNNING, PAUSED, STOPPED
  const [activeTrains, setActiveTrains] = useState(INITIAL_TRAIN_OPERATIONS);
  const [selectedTrain, setSelectedTrain] = useState(INITIAL_TRAIN_OPERATIONS[0]);
  const [conflicts, setConflicts] = useState(INITIAL_CONFLICTS);
  const [aiRecommendations, setAiRecommendations] = useState(INITIAL_AI_RECOMMENDATIONS);
  const [aiSafeMode, setAiSafeMode] = useState(false);
  const [dispatchDecisions, setDispatchDecisions] = useState([
    {
      id: 'DEC-1001',
      simulationId: 'sim-mumbai-ahmedabad-demo',
      trainOperationId: 'top-22904',
      trainNumber: '22904',
      action: 'HOLD',
      reason: 'Hold for Rajdhani 12951 priority clearance',
      actor: 'OPERATOR',
      createdAt: new Date(Date.now() - 300000).toISOString()
    }
  ]);
  const [wsConnected, setWsConnected] = useState(false);
  const [systemHealth, setSystemHealth] = useState({
    status: 'HEALTHY',
    gateway: 'UP',
    simulationService: 'UP',
    catalogService: 'UP',
    kafka: 'UP',
    qdrant: 'UP',
    influx: 'UP',
    simulationLagMs: 14,
    tickDurationNanos: 850000
  });

  const [operationalAlerts, setOperationalAlerts] = useState([
    {
      id: 'ALT-1',
      severity: 'WARNING',
      title: 'Headway Buffer Warning',
      message: 'Rajdhani 12951 closing headway on Section S-104.',
      timestamp: new Date(Date.now() - 60000).toISOString(),
      read: false
    }
  ]);

  const { isAuthenticated } = useAuth();

  // Connect STOMP WebSocket on mount — only when authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      setWsConnected(false);
      return;
    }
    simulationWs.connect();
    const unsubConnection = simulationWs.onConnectionChange((connected) => {
      setWsConnected(connected);
    });

    // Subscribe to live simulation ticks
    const unsubSim = simulationWs.subscribe(`/topic/simulation.live.${activeSimulation.id}`, (tick) => {
      if (tick && tick.simulationTime) {
        setClockTime(new Date(tick.simulationTime));
        if (tick.speedFactor) setSpeedFactor(tick.speedFactor);
        if (tick.simulationLagMs) {
          setSystemHealth((prev) => ({ ...prev, simulationLagMs: tick.simulationLagMs }));
        }
      }
    });

    // Subscribe to dispatch decisions
    const unsubDispatch = simulationWs.subscribe(`/topic/dispatch.${activeSimulation.id}`, (decision) => {
      if (decision) {
        setDispatchDecisions((prev) => [decision, ...prev]);
      }
    });

    return () => {
      unsubConnection();
      unsubSim();
      unsubDispatch();
    };
  }, [activeSimulation.id, isAuthenticated]);

  // High-fidelity local simulation tick when backend is offline or running locally
  useEffect(() => {
    if (simStatus !== 'RUNNING') return;

    const intervalMs = Math.max(100, Math.floor(1000 / Math.min(speedFactor, 10)));

    const timer = setInterval(() => {
      // Advance clock
      setClockTime((prev) => new Date(prev.getTime() + 1000 * speedFactor));

      // Advance train positions smoothly along section
      setActiveTrains((prevTrains) =>
        prevTrains.map((train) => {
          if (train.state === 'HELD' || train.state === 'ARRIVED_DESTINATION' || train.state === 'CANCELLED') {
            return train;
          }

          let newPercent = train.percentThroughSection + 0.008 * speedFactor;
          let newStation = train.currentStationCode;
          let nextStation = train.nextStationCode;
          let newState = train.state;
          let newSpeed = train.currentSpeedKmh;

          if (newPercent >= 1.0) {
            newPercent = 0.0;
            // Advance to next station on corridor
            const currentIdx = CORRIDOR_STATIONS.findIndex((s) => s.code === train.nextStationCode);
            if (currentIdx !== -1 && currentIdx < CORRIDOR_STATIONS.length - 1) {
              newStation = CORRIDOR_STATIONS[currentIdx].code;
              nextStation = CORRIDOR_STATIONS[currentIdx + 1].code;
              newState = 'RUNNING';
            } else {
              newState = 'ARRIVED_DESTINATION';
              newSpeed = 0.0;
            }
          }

          return {
            ...train,
            percentThroughSection: Math.min(1.0, newPercent),
            currentStationCode: newStation,
            nextStationCode: nextStation,
            state: newState,
            currentSpeedKmh: newSpeed,
            lastUpdated: new Date().toISOString()
          };
        })
      );
    }, intervalMs);

    return () => clearInterval(timer);
  }, [simStatus, speedFactor]);

  // Simulation Controls
  const startSimulation = useCallback(async (options) => {
    try {
      await simulationApi.startSimulation(activeSimulation.id, options);
    } catch (err) {
      console.warn('Backend start failed, activating local simulated clock:', err.message);
    }
    setSimStatus('RUNNING');
    setActiveSimulation((prev) => ({ ...prev, status: 'RUNNING' }));
  }, [activeSimulation.id]);

  const pauseSimulation = useCallback(async () => {
    try {
      await simulationApi.pauseSimulation(activeSimulation.id);
    } catch (err) {
      console.warn('Backend pause failed, updating locally:', err.message);
    }
    setSimStatus('PAUSED');
    setActiveSimulation((prev) => ({ ...prev, status: 'PAUSED' }));
  }, [activeSimulation.id]);

  const resumeSimulation = useCallback(async () => {
    try {
      await simulationApi.resumeSimulation(activeSimulation.id);
    } catch (err) {
      console.warn('Backend resume failed, updating locally:', err.message);
    }
    setSimStatus('RUNNING');
    setActiveSimulation((prev) => ({ ...prev, status: 'RUNNING' }));
  }, [activeSimulation.id]);

  const stopSimulation = useCallback(async () => {
    try {
      await simulationApi.stopSimulation(activeSimulation.id);
    } catch (err) {
      console.warn('Backend stop failed, updating locally:', err.message);
    }
    setSimStatus('STOPPED');
    setActiveSimulation((prev) => ({ ...prev, status: 'STOPPED' }));
  }, [activeSimulation.id]);

  const changeSpeed = useCallback(async (factor) => {
    const num = Number(factor);
    setSpeedFactor(num);
    try {
      await simulationApi.setSpeed(activeSimulation.id, num);
    } catch (err) {
      console.warn('Backend speed update failed, updating locally:', err.message);
    }
    setActiveSimulation((prev) => ({ ...prev, speedFactor: num }));
  }, [activeSimulation.id]);

  const switchSimulation = useCallback((simId) => {
    const target = simulationsList.find((s) => s.id === simId);
    if (target) {
      setActiveSimulation(target);
      setSimStatus(target.status);
      setSpeedFactor(target.speedFactor || 1.0);
    }
  }, [simulationsList]);

  const createNewSimulation = useCallback(async (data) => {
    const newSim = {
      id: `sim-${Date.now().toString(36)}`,
      name: data.name || 'Custom Simulation',
      status: 'CREATED',
      clockMode: data.clockMode || 'REAL_TIME',
      speedFactor: Number(data.speedFactor) || 1.0,
      seed: Number(data.seed) || 42,
      simulationTime: new Date().toISOString()
    };
    try {
      const res = await simulationApi.createSimulation(data);
      if (res && res.id) {
        newSim.id = res.id;
      }
    } catch (e) {
      console.warn('Backend create failed, storing locally:', e.message);
    }
    setSimulationsList((prev) => [newSim, ...prev]);
    setActiveSimulation(newSim);
    setSimStatus('CREATED');
    return newSim;
  }, []);

  // Dispatch Actions
  const holdTrain = useCallback(async (trainOpId, holdDurationSeconds = 300, reason = 'Operator hold') => {
    try {
      await dispatchApi.holdTrain(activeSimulation.id, {
        trainOperationId: trainOpId,
        holdDurationSeconds,
        reason,
        actor: 'OPERATOR'
      });
    } catch (e) {
      console.warn('Backend hold failed, applying local state:', e.message);
    }

    setActiveTrains((prev) =>
      prev.map((t) => (t.trainOperationId === trainOpId ? { ...t, state: 'HELD', currentSpeedKmh: 0 } : t))
    );

    const decision = {
      id: `DEC-${Date.now().toString().slice(-4)}`,
      simulationId: activeSimulation.id,
      trainOperationId: trainOpId,
      trainNumber: activeTrains.find((t) => t.trainOperationId === trainOpId)?.trainNumber || 'TRAIN',
      action: 'HOLD',
      reason,
      actor: 'OPERATOR',
      createdAt: new Date().toISOString()
    };
    setDispatchDecisions((prev) => [decision, ...prev]);
  }, [activeSimulation.id, activeTrains]);

  const releaseTrain = useCallback(async (trainOpId, reason = 'Operator release') => {
    try {
      await dispatchApi.releaseTrain(activeSimulation.id, {
        trainOperationId: trainOpId,
        reason,
        actor: 'OPERATOR'
      });
    } catch (e) {
      console.warn('Backend release failed, applying local state:', e.message);
    }

    setActiveTrains((prev) =>
      prev.map((t) => (t.trainOperationId === trainOpId ? { ...t, state: 'RUNNING', currentSpeedKmh: 95 } : t))
    );

    const decision = {
      id: `DEC-${Date.now().toString().slice(-4)}`,
      simulationId: activeSimulation.id,
      trainOperationId: trainOpId,
      trainNumber: activeTrains.find((t) => t.trainOperationId === trainOpId)?.trainNumber || 'TRAIN',
      action: 'RELEASE',
      reason,
      actor: 'OPERATOR',
      createdAt: new Date().toISOString()
    };
    setDispatchDecisions((prev) => [decision, ...prev]);
  }, [activeSimulation.id, activeTrains]);

  const assignPlatform = useCallback(async (trainOpId, platformId, reason = 'Manual platform reassignment') => {
    try {
      await dispatchApi.assignPlatform(activeSimulation.id, {
        trainOperationId: trainOpId,
        platformId,
        reason,
        actor: 'OPERATOR'
      });
    } catch (e) {
      console.warn('Backend platform assign failed, applying local state:', e.message);
    }

    setActiveTrains((prev) =>
      prev.map((t) => (t.trainOperationId === trainOpId ? { ...t, currentPlatformId: platformId } : t))
    );

    const decision = {
      id: `DEC-${Date.now().toString().slice(-4)}`,
      simulationId: activeSimulation.id,
      trainOperationId: trainOpId,
      trainNumber: activeTrains.find((t) => t.trainOperationId === trainOpId)?.trainNumber || 'TRAIN',
      action: 'ASSIGN_PLATFORM',
      reason: `${reason} -> ${platformId}`,
      actor: 'OPERATOR',
      createdAt: new Date().toISOString()
    };
    setDispatchDecisions((prev) => [decision, ...prev]);
  }, [activeSimulation.id, activeTrains]);

  const changePriority = useCallback(async (trainOpId, newPriority, reason = 'Priority override') => {
    try {
      await dispatchApi.changePriority(activeSimulation.id, {
        trainOperationId: trainOpId,
        newPriority: Number(newPriority),
        reason,
        actor: 'OPERATOR'
      });
    } catch (e) {
      console.warn('Backend priority change failed, applying locally:', e.message);
    }

    setActiveTrains((prev) =>
      prev.map((t) => (t.trainOperationId === trainOpId ? { ...t, currentPriority: Number(newPriority) } : t))
    );
  }, [activeSimulation.id]);

  const injectDelay = useCallback(async (trainOpId, delayMinutes, cause = 'SIGNAL_FAILURE') => {
    try {
      await dispatchApi.injectDelay(activeSimulation.id, {
        trainOperationId: trainOpId,
        delayMinutes: Number(delayMinutes),
        cause,
        actor: 'OPERATOR'
      });
    } catch (e) {
      console.warn('Backend delay injection failed, applying locally:', e.message);
    }

    setActiveTrains((prev) =>
      prev.map((t) =>
        t.trainOperationId === trainOpId
          ? {
              ...t,
              delayMinutes: (t.delayMinutes || 0) + Number(delayMinutes),
              state: 'DELAYED'
            }
          : t
      )
    );
  }, [activeSimulation.id]);

  const approveAIRecommendation = useCallback(async (recId) => {
    setAiRecommendations((prev) =>
      prev.map((r) => (r.id === recId ? { ...r, status: 'APPROVED' } : r))
    );
    const rec = aiRecommendations.find((r) => r.id === recId);
    if (rec && rec.affectedTrains && rec.affectedTrains[0]) {
      const train = activeTrains.find((t) => t.trainNumber === rec.affectedTrains[0]);
      if (train) {
        holdTrain(train.trainOperationId, 240, `Approved AI Recommendation: ${rec.title}`);
      }
    }
  }, [aiRecommendations, activeTrains, holdTrain]);

  const rejectAIRecommendation = useCallback((recId) => {
    setAiRecommendations((prev) =>
      prev.map((r) => (r.id === recId ? { ...r, status: 'REJECTED' } : r))
    );
  }, []);

  const toggleAISafeMode = useCallback(() => {
    setAiSafeMode((prev) => !prev);
  }, []);

  const addAlert = useCallback((alert) => {
    setOperationalAlerts((prev) => [
      {
        id: `ALT-${Date.now()}`,
        timestamp: new Date().toISOString(),
        read: false,
        ...alert
      },
      ...prev
    ]);
  }, []);

  return (
    <SimulationContext.Provider
      value={{
        activeSimulation,
        simulationsList,
        clockTime,
        speedFactor,
        simStatus,
        activeTrains,
        selectedTrain,
        setSelectedTrain,
        conflicts,
        aiRecommendations,
        aiSafeMode,
        dispatchDecisions,
        wsConnected,
        systemHealth,
        operationalAlerts,
        startSimulation,
        pauseSimulation,
        resumeSimulation,
        stopSimulation,
        setSpeed: changeSpeed,
        switchSimulation,
        createSimulation: createNewSimulation,
        holdTrain,
        releaseTrain,
        assignPlatform,
        changePriority,
        injectDelay,
        approveAIRecommendation,
        rejectAIRecommendation,
        toggleAISafeMode,
        addAlert
      }}
    >
      {children}
    </SimulationContext.Provider>
  );
};

export const useSimulation = () => {
  const context = useContext(SimulationContext);
  if (!context) throw new Error('useSimulation must be used within a SimulationProvider');
  return context;
};

export default SimulationContext;
