import { isValidUUID, generateUUID, CORRIDOR_STATIONS } from './simulationModel.js';
import { SimulationContext } from './useSimulation.js';
import { useState, useEffect, useCallback } from "react";
import { simulationApi } from '../api/simulationApi.js';
import { trainOpsApi } from '../api/trainOpsApi.js';
import { dispatchApi } from '../api/dispatchApi.js';
import "../api/aiCopilotApi.js";
import { analyticsApi } from '../api/analyticsApi.js';
import { generationApi } from '../api/generationApi.js';
import { simulationWs } from '../services/websocket/simulationWs.js';
import { useAuth } from "./useAuth.js";
import { toast } from '../utils/toast.js';


// Helper to validate UUID format for Spring Boot backend path parameters


// Generate deterministic or random UUID fallback


// Standard railway stations on the Ahmedabad - Mumbai Western Railway Corridor


export const SimulationProvider = ({ children }) => {
  // Active Simulation (using standard UUID or loaded from backend)
  const [activeSimulation, setActiveSimulation] = useState({
    id: null,
    name: 'Mumbai–Ahmedabad Western Corridor High-Density Simulation',
    status: 'STOPPED',
    clockMode: 'REAL_TIME',
    speedFactor: 1.0,
    seed: 42,
    simulationTime: new Date().toISOString()
  });

  const [simulationsList, setSimulationsList] = useState([]);
  const [clockTime, setClockTime] = useState(new Date());
  const [speedFactor, setSpeedFactor] = useState(1.0);
  const [simStatus, setSimStatus] = useState('STOPPED'); // RUNNING, PAUSED, STOPPED
  const [activeTrains, setActiveTrains] = useState([]);
  const [selectedTrain, setSelectedTrain] = useState(null);
  const [conflicts] = useState([]);
  const [aiRecommendations, setAiRecommendations] = useState([]);
  const [aiSafeMode, setAiSafeMode] = useState(false);
  const [dispatchDecisions, setDispatchDecisions] = useState([]);
  const [wsConnected, setWsConnected] = useState(false);
  const [systemHealth, setSystemHealth] = useState({
    status: 'UNKNOWN',
    gateway: 'UNKNOWN',
    simulationService: 'UNKNOWN',
    catalogService: 'UNKNOWN',
    kafka: 'UNKNOWN',
    qdrant: 'UNKNOWN',
    influx: 'UNKNOWN',
    simulationLagMs: 0,
    tickDurationNanos: 0
  });

  const [operationalAlerts, setOperationalAlerts] = useState([]);
  const { isAuthenticated } = useAuth();

  // Synchronize Simulation list from Backend API Gateway on Mount
  const fetchSimulationsFromBackend = useCallback(() => {
    if (!isAuthenticated) return;
    return simulationApi.listSimulations().then(list => {
      if (list && Array.isArray(list) && list.length > 0) {
        setSimulationsList(list);
        const match = list.find((s) => s.id === activeSimulation.id) || list[0];
        setActiveSimulation(match);
        setSimStatus(match.status || 'STOPPED');
        setSpeedFactor(match.speedFactor || 1.0);
      }
    }).catch(e => {
      console.info('[SimulationContext] Gateway simulations fetch note:', e.message);
    });
  }, [isAuthenticated, activeSimulation.id]);

  useEffect(() => {
    void fetchSimulationsFromBackend();
  }, [fetchSimulationsFromBackend]);

  // Connect STOMP WebSocket on mount via API Gateway route — only when authenticated
  useEffect(() => {
    if (!isAuthenticated) {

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

    // Subscribe to live train GPS radar stream (/topic/simulation/{simulationId}/trains)
    const unsubRadar = simulationWs.subscribe(`/topic/simulation/${activeSimulation.id}/trains`, (trainUpdate) => {
      if (trainUpdate && (trainUpdate.trainOperationId || trainUpdate.trainNumber || trainUpdate.id)) {
        const opId = trainUpdate.trainOperationId || trainUpdate.id;
        setActiveTrains((prev) => {
          const idx = prev.findIndex((t) => (t.trainOperationId || t.id) === opId);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = { ...next[idx], ...trainUpdate };
            return next;
          }
          return [trainUpdate, ...prev];
        });
        setSelectedTrain((prev) => {
          if (!prev) return trainUpdate;
          if ((prev.trainOperationId || prev.id) === opId) {
            return { ...prev, ...trainUpdate };
          }
          return prev;
        });
      }
    });

    return () => {
      unsubConnection();
      unsubSim();
      unsubDispatch();
      unsubRadar();
    };
  }, [activeSimulation.id, isAuthenticated]);

  // Fetch backend train operations & dispatch records when activeSimulation.id changes
  useEffect(() => {
    if (!isAuthenticated || !isValidUUID(activeSimulation.id)) return;

    let isMounted = true;

    const loadBackendData = async () => {
      try {
        const [liveTrainsRes, decisionsRes, alertsRes] = await Promise.allSettled([
          trainOpsApi.listLiveTrains(activeSimulation.id),
          dispatchApi.getDecisions(activeSimulation.id),
          trainOpsApi.getRecentAlerts(activeSimulation.id)
        ]);

        if (isMounted) {
          if (liveTrainsRes.status === 'fulfilled' && Array.isArray(liveTrainsRes.value) && liveTrainsRes.value.length > 0) {
            setActiveTrains(liveTrainsRes.value);
            setSelectedTrain(previous => liveTrainsRes.value.find(train => (train.trainOperationId || train.id) === (previous?.trainOperationId || previous?.id)) || liveTrainsRes.value[0]);
          }
          if (decisionsRes.status === 'fulfilled' && Array.isArray(decisionsRes.value) && decisionsRes.value.length > 0) {
            setDispatchDecisions(decisionsRes.value);
          }
          if (alertsRes.status === 'fulfilled' && Array.isArray(alertsRes.value) && alertsRes.value.length > 0) {
            setOperationalAlerts(alertsRes.value);
          }
        }
      } catch (err) {
        console.info('[SimulationContext] Background data sync note:', err.message);
      }
    };

    loadBackendData();

    return () => {
      isMounted = false;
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

          let newPercent = (train.percentThroughSection || 0) + 0.008 * speedFactor;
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

  // Helper to ensure target simulation ID is a valid backend UUID
  const ensureValidBackendSimulation = useCallback(async () => {
    if (isValidUUID(activeSimulation.id)) {
      return activeSimulation.id;
    }
    try {
      const created = await simulationApi.createSimulation({
        name: activeSimulation.name || 'Mumbai–Ahmedabad Western Corridor High-Density Simulation',
        clockMode: activeSimulation.clockMode || 'REAL_TIME',
        speedFactor: speedFactor || 1.0,
        seed: activeSimulation.seed || 42
      });
      if (created && created.id) {
        setActiveSimulation(created);
        setSimulationsList((prev) => [created, ...prev.filter((s) => s.id !== activeSimulation.id)]);
        return created.id;
      }
    } catch (e) {
      console.warn('Auto simulation initialization failed, using generated UUID:', e.message);
    }
    const fallbackId = generateUUID();
    setActiveSimulation((prev) => ({ ...prev, id: fallbackId }));
    return fallbackId;
  }, [activeSimulation, speedFactor]);

  // Simulation Engine Controls via Gateway
  const startSimulation = useCallback(async (options = {}) => {
    try {
      const simId = await ensureValidBackendSimulation();
      const res = await simulationApi.startSimulation(simId, options);
      setSimStatus('RUNNING');
      setActiveSimulation((prev) => ({ ...prev, status: 'RUNNING' }));
      toast.success('Simulation Started', res?.message || 'Live timetable & train physics engine running.');
    } catch (err) {
      toast.error('Simulation Start Failed', err.message || 'Failed to start simulation.');
      throw err;
    }
  }, [ensureValidBackendSimulation]);

  const pauseSimulation = useCallback(async () => {
    try {
      if (!isValidUUID(activeSimulation.id)) {
        throw new Error('No active simulation scenario selected.');
      }
      const res = await simulationApi.pauseSimulation(activeSimulation.id);
      setSimStatus('PAUSED');
      setActiveSimulation((prev) => ({ ...prev, status: 'PAUSED' }));
      toast.info('Simulation Paused', res?.message || 'Clock and movement updates suspended.');
    } catch (err) {
      toast.error('Pause Failed', err.message || 'Failed to pause simulation.');
      throw err;
    }
  }, [activeSimulation.id]);

  const resumeSimulation = useCallback(async () => {
    try {
      if (!isValidUUID(activeSimulation.id)) {
        throw new Error('No active simulation scenario selected.');
      }
      const res = await simulationApi.resumeSimulation(activeSimulation.id);
      setSimStatus('RUNNING');
      setActiveSimulation((prev) => ({ ...prev, status: 'RUNNING' }));
      toast.success('Simulation Resumed', res?.message || 'Train movements and timetabling active.');
    } catch (err) {
      toast.error('Resume Failed', err.message || 'Failed to resume simulation.');
      throw err;
    }
  }, [activeSimulation.id]);

  const stopSimulation = useCallback(async () => {
    try {
      if (!isValidUUID(activeSimulation.id)) {
        throw new Error('No active simulation scenario selected.');
      }
      const res = await simulationApi.stopSimulation(activeSimulation.id);
      setSimStatus('STOPPED');
      setActiveSimulation((prev) => ({ ...prev, status: 'STOPPED' }));
      toast.warning('Simulation Stopped', res?.message || 'All active train operations halted.');
    } catch (err) {
      toast.error('Stop Failed', err.message || 'Failed to stop simulation.');
      throw err;
    }
  }, [activeSimulation.id]);

  const changeSpeed = useCallback(async (factor) => {
    const num = Number(factor);
    try {
      if (isValidUUID(activeSimulation.id)) {
        await simulationApi.setSpeed(activeSimulation.id, num);
      }
      setSpeedFactor(num);
      setActiveSimulation((prev) => ({ ...prev, speedFactor: num }));
      toast.info('Simulation Speed Updated', `Running at ${num}x time multiplier.`);
    } catch (err) {
      toast.error('Speed Update Failed', err.message || 'Failed to update simulation speed.');
      throw err;
    }
  }, [activeSimulation.id]);

  const switchSimulation = useCallback((simId) => {
    const target = simulationsList.find((s) => s.id === simId);
    if (target) {
      setActiveSimulation(target);
      setSimStatus(target.status);
      setSpeedFactor(target.speedFactor || 1.0);
      toast.info('Simulation Switched', `Active scenario: ${target.name}`);
    }
  }, [simulationsList]);

  const createNewSimulation = useCallback(async (data) => {
    try {
      const res = await simulationApi.createSimulation(data);
      const newSim = res?.data || res;
      toast.success('Simulation Initialized', `Scenario '${newSim.name || data.name}' created.`);
      setSimulationsList((prev) => [newSim, ...prev]);
      setActiveSimulation(newSim);
      setSimStatus(newSim.status || 'CREATED');
      return newSim;
    } catch (e) {
      toast.error('Simulation Creation Failed', e.message || 'Could not create simulation.');
      throw e;
    }
  }, []);

  // Train Generation Engine via Gateway
  const runGeneration = useCallback(async ({ horizonDays = 7, mode = 'ON', seed = 42 } = {}) => {
    const simId = await ensureValidBackendSimulation();
    try {
      const res = await generationApi.runGeneration(simId, {
        horizonDays: Number(horizonDays),
        mode,
        seed: Number(seed)
      });
      // Synchronize train list from backend
      try {
        const trainsRes = await trainOpsApi.listTrains(simId);
        if (trainsRes && Array.isArray(trainsRes) && trainsRes.length > 0) {
          setActiveTrains(trainsRes);
        }
      } catch {
        // ignore
      }
      toast.success('Timetable Generation Completed', res?.message || 'Generated new schedule services successfully.');
      return res;
    } catch (err) {
      toast.error('Generation Failed', err.message || 'Timetable generation failed.');
      throw err;
    }
  }, [ensureValidBackendSimulation]);

  // Dispatch Actions via Gateway (strictly executes real backend API, toasts on true response)
  const holdTrain = useCallback(async (trainOpId, holdDurationSeconds = 300, reason = 'Operator hold') => {
    try {
      if (!isValidUUID(activeSimulation?.id)) {
        throw new Error('No valid active simulation selected in database.');
      }
      if (!isValidUUID(trainOpId)) {
        throw new Error(`Train operation ID '${trainOpId}' is not a valid database UUID.`);
      }

      const res = await dispatchApi.holdTrain(activeSimulation.id, {
        trainOperationId: trainOpId,
        holdDurationSeconds: Number(holdDurationSeconds),
        reason,
        actor: 'OPERATOR'
      });

      setActiveTrains((prev) =>
        prev.map((t) => ((t.trainOperationId || t.id) === trainOpId ? { ...t, state: 'HELD', currentSpeedKmh: 0 } : t))
      );

      const trainItem = activeTrains.find((t) => (t.trainOperationId || t.id) === trainOpId);
      const decision = res?.data || res || {
        id: `DEC-${Date.now().toString().slice(-4)}`,
        simulationId: activeSimulation.id,
        trainOperationId: trainOpId,
        trainNumber: trainItem?.trainNumber || 'TRAIN',
        action: 'HOLD',
        reason,
        actor: 'OPERATOR',
        createdAt: new Date().toISOString()
      };
      setDispatchDecisions((prev) => [decision, ...prev]);
      toast.warning('Train Held (Regulation)', res?.message || `${trainItem?.trainNumber || 'Train'} held: ${reason}`);
      return res;
    } catch (err) {
      toast.error('Hold Train Failed', err.message || 'Failed to hold train operation.');
      throw err;
    }
  }, [activeSimulation, activeTrains]);

  const releaseTrain = useCallback(async (trainOpId, reason = 'Operator release') => {
    try {
      if (!isValidUUID(activeSimulation?.id)) {
        throw new Error('No valid active simulation selected in database.');
      }
      if (!isValidUUID(trainOpId)) {
        throw new Error(`Train operation ID '${trainOpId}' is not a valid database UUID.`);
      }

      const res = await dispatchApi.releaseTrain(activeSimulation.id, {
        trainOperationId: trainOpId,
        reason,
        actor: 'OPERATOR'
      });

      setActiveTrains((prev) =>
        prev.map((t) => ((t.trainOperationId || t.id) === trainOpId ? { ...t, state: 'RUNNING', currentSpeedKmh: 95 } : t))
      );

      const trainItem = activeTrains.find((t) => (t.trainOperationId || t.id) === trainOpId);
      const decision = res?.data || res || {
        id: `DEC-${Date.now().toString().slice(-4)}`,
        simulationId: activeSimulation.id,
        trainOperationId: trainOpId,
        trainNumber: trainItem?.trainNumber || 'TRAIN',
        action: 'RELEASE',
        reason,
        actor: 'OPERATOR',
        createdAt: new Date().toISOString()
      };
      setDispatchDecisions((prev) => [decision, ...prev]);
      toast.success('Train Released', res?.message || `${trainItem?.trainNumber || 'Train'} cleared for line section.`);
      return res;
    } catch (err) {
      toast.error('Release Train Failed', err.message || 'Failed to release train operation.');
      throw err;
    }
  }, [activeSimulation, activeTrains]);

  const assignPlatform = useCallback(async (trainOpId, platformId, reason = 'Manual platform reassignment') => {
    try {
      if (!isValidUUID(activeSimulation?.id)) {
        throw new Error('No valid active simulation selected in database.');
      }
      if (!isValidUUID(trainOpId)) {
        throw new Error(`Train operation ID '${trainOpId}' is not a valid database UUID.`);
      }

      const res = await dispatchApi.assignPlatform(activeSimulation.id, {
        trainOperationId: trainOpId,
        platformId,
        reason,
        actor: 'OPERATOR'
      });

      setActiveTrains((prev) =>
        prev.map((t) => ((t.trainOperationId || t.id) === trainOpId ? { ...t, currentPlatformId: platformId } : t))
      );

      const trainItem = activeTrains.find((t) => (t.trainOperationId || t.id) === trainOpId);
      const decision = res?.data || res || {
        id: `DEC-${Date.now().toString().slice(-4)}`,
        simulationId: activeSimulation.id,
        trainOperationId: trainOpId,
        trainNumber: trainItem?.trainNumber || 'TRAIN',
        action: 'ASSIGN_PLATFORM',
        reason: `${reason} -> ${platformId}`,
        actor: 'OPERATOR',
        createdAt: new Date().toISOString()
      };
      setDispatchDecisions((prev) => [decision, ...prev]);
      toast.success('Platform Reassigned', res?.message || `${trainItem?.trainNumber || 'Train'} assigned to Platform ${platformId}`);
      return res;
    } catch (err) {
      toast.error('Assign Platform Failed', err.message || 'Failed to reassign platform.');
      throw err;
    }
  }, [activeSimulation, activeTrains]);

  const changePriority = useCallback(async (trainOpId, newPriority, reason = 'Priority override') => {
    try {
      if (!isValidUUID(activeSimulation?.id)) {
        throw new Error('No valid active simulation selected in database.');
      }
      if (!isValidUUID(trainOpId)) {
        throw new Error(`Train operation ID '${trainOpId}' is not a valid database UUID.`);
      }

      const res = await dispatchApi.changePriority(activeSimulation.id, {
        trainOperationId: trainOpId,
        newPriority: Number(newPriority),
        reason,
        actor: 'OPERATOR'
      });

      setActiveTrains((prev) =>
        prev.map((t) => ((t.trainOperationId || t.id) === trainOpId ? { ...t, currentPriority: Number(newPriority) } : t))
      );
      const trainItem = activeTrains.find((t) => (t.trainOperationId || t.id) === trainOpId);
      toast.info('Priority Changed', res?.message || `${trainItem?.trainNumber || 'Train'} updated to Priority ${newPriority}`);
      return res;
    } catch (err) {
      toast.error('Change Priority Failed', err.message || 'Failed to change train priority.');
      throw err;
    }
  }, [activeSimulation, activeTrains]);

  const injectDelay = useCallback(async (trainOpId, delayMinutes, cause = 'SIGNAL_FAILURE') => {
    try {
      if (!isValidUUID(activeSimulation?.id)) {
        throw new Error('No valid active simulation selected in database.');
      }
      if (!isValidUUID(trainOpId)) {
        throw new Error(`Train operation ID '${trainOpId}' is not a valid database UUID.`);
      }

      const res = await dispatchApi.injectDelay(activeSimulation.id, {
        trainOperationId: trainOpId,
        delayMinutes: Number(delayMinutes),
        cause,
        actor: 'OPERATOR'
      });

      setActiveTrains((prev) =>
        prev.map((t) =>
          (t.trainOperationId || t.id) === trainOpId
            ? {
                ...t,
                delayMinutes: (t.delayMinutes || 0) + Number(delayMinutes),
                state: 'DELAYED'
              }
            : t
        )
      );
      const trainItem = activeTrains.find((t) => (t.trainOperationId || t.id) === trainOpId);
      toast.warning('Delay Injected', res?.message || `Added +${delayMinutes}m delay to ${trainItem?.trainNumber || 'Train'} (${cause})`);
      return res;
    } catch (err) {
      toast.error('Inject Delay Failed', err.message || 'Failed to inject delay.');
      throw err;
    }
  }, [activeSimulation, activeTrains]);

  // Schedule a Catalog Train into Active Simulation Network (Section 4.1)
  const scheduleTrainInSimulation = useCallback(async (payload) => {
    try {
      const simId = await ensureValidBackendSimulation();
      const res = await simulationApi.scheduleTrainInSimulation(simId, payload);
      const scheduledTrain = res?.data || res;
      if (scheduledTrain) {
        setActiveTrains((prev) => {
          const id = scheduledTrain.trainOperationId || scheduledTrain.id;
          const exists = prev.some((t) => (t.trainOperationId || t.id) === id);
          return exists ? prev : [scheduledTrain, ...prev];
        });
        setSelectedTrain(scheduledTrain);
      }
      toast.success('Train Scheduled', `Train ${payload.trainNumber} placed onto corridor network with live GPS.`);
      return scheduledTrain;
    } catch (err) {
      toast.error('Schedule Failed', err.message || 'Could not schedule train into simulation.');
      throw err;
    }
  }, [ensureValidBackendSimulation]);

  // Deploy Ad-Hoc Special Train (Section 4.3)
  const deployAdhocTrain = useCallback(async (payload) => {
    try {
      const simId = await ensureValidBackendSimulation();
      const res = await simulationApi.deployAdhocTrain(simId, payload);
      const adhocTrain = res?.data || res;
      if (adhocTrain) {
        setActiveTrains((prev) => {
          const id = adhocTrain.trainOperationId || adhocTrain.id;
          const exists = prev.some((t) => (t.trainOperationId || t.id) === id);
          return exists ? prev : [adhocTrain, ...prev];
        });
        setSelectedTrain(adhocTrain);
      }
      toast.success('Ad-Hoc Special Train Deployed', `${payload.trainName || payload.trainNumber} injected onto track.`);
      return adhocTrain;
    } catch (err) {
      toast.error('Deploy Failed', err.message || 'Could not deploy ad-hoc special train.');
      throw err;
    }
  }, [ensureValidBackendSimulation]);

  // AI Recommendations & Autopilot
  const approveAIRecommendation = useCallback(async (recId) => {
    setAiRecommendations((prev) =>
      prev.map((r) => (r.id === recId ? { ...r, status: 'APPROVED' } : r))
    );
    const rec = aiRecommendations.find((r) => r.id === recId);
    if (rec && rec.affectedTrains && rec.affectedTrains[0]) {
      const train = activeTrains.find((t) => t.trainNumber === rec.affectedTrains[0]);
      if (train) {
        holdTrain(train.trainOperationId || train.id, 240, `Approved AI Recommendation: ${rec.title}`);
      }
    }
    toast.success('AI Recommendation Approved', 'Dispatched action to network interlocking.');
  }, [aiRecommendations, activeTrains, holdTrain]);

  const rejectAIRecommendation = useCallback((recId) => {
    setAiRecommendations((prev) =>
      prev.map((r) => (r.id === recId ? { ...r, status: 'REJECTED' } : r))
    );
    toast.info('AI Recommendation Rejected', 'Operator manual override applied.');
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

  // Extra helper API queries
  const fetchStationDisplayBoard = useCallback(async (stationCodeOrId) => {
    if (!isAuthenticated) return null;
    try {
      if (isValidUUID(activeSimulation.id)) {
        return await trainOpsApi.getStationDisplayBoard(activeSimulation.id, stationCodeOrId);
      }
    } catch (e) {
      console.info('[SimulationContext] Display board fetch note:', e.message);
    }
    return null;
  }, [activeSimulation.id, isAuthenticated]);

  const fetchTrainStops = useCallback(async (operationId) => {
    if (!isAuthenticated) return [];
    try {
      if (isValidUUID(activeSimulation.id) && isValidUUID(operationId)) {
        return await trainOpsApi.getStops(activeSimulation.id, operationId);
      }
    } catch (e) {
      console.info('[SimulationContext] Train stops fetch note:', e.message);
    }
    return [];
  }, [activeSimulation.id, isAuthenticated]);

  const fetchTrainDelays = useCallback(async (operationId) => {
    if (!isAuthenticated) return [];
    try {
      if (isValidUUID(activeSimulation.id) && isValidUUID(operationId)) {
        return await trainOpsApi.getDelays(activeSimulation.id, operationId);
      }
    } catch (e) {
      console.info('[SimulationContext] Train delays fetch note:', e.message);
    }
    return [];
  }, [activeSimulation.id, isAuthenticated]);

  const fetchTrainInventory = useCallback(async (operationId) => {
    if (!isAuthenticated) return null;
    try {
      if (isValidUUID(activeSimulation.id) && isValidUUID(operationId)) {
        return await trainOpsApi.getTrainInventory(activeSimulation.id, operationId);
      }
    } catch (e) {
      console.info('[SimulationContext] Train inventory fetch note:', e.message);
    }
    return null;
  }, [activeSimulation.id, isAuthenticated]);

  const fetchOTPMetrics = useCallback(async () => {
    if (!isAuthenticated) return null;
    try {
      if (isValidUUID(activeSimulation.id)) {
        return await analyticsApi.getOTPMetrics(activeSimulation.id);
      }
    } catch (e) {
      console.info('[SimulationContext] OTP metrics fetch note:', e.message);
    }
    return null;
  }, [activeSimulation.id, isAuthenticated]);

  const fetchEnergyMetrics = useCallback(async () => {
    if (!isAuthenticated) return null;
    try {
      if (isValidUUID(activeSimulation.id)) {
        return await analyticsApi.getEnergyMetrics(activeSimulation.id);
      }
    } catch (e) {
      console.info('[SimulationContext] Energy metrics fetch note:', e.message);
    }
    return null;
  }, [activeSimulation.id, isAuthenticated]);

  const fetchPostMortemReport = useCallback(async () => {
    if (!isAuthenticated) return null;
    try {
      if (isValidUUID(activeSimulation.id)) {
        return await analyticsApi.getPostMortemReport(activeSimulation.id);
      }
    } catch (e) {
      console.info('[SimulationContext] Post mortem report fetch note:', e.message);
    }
    return null;
  }, [activeSimulation.id, isAuthenticated]);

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
        runGeneration,
        holdTrain,
        releaseTrain,
        assignPlatform,
        changePriority,
        injectDelay,
        scheduleTrainInSimulation,
        deployAdhocTrain,
        approveAIRecommendation,
        rejectAIRecommendation,
        toggleAISafeMode,
        addAlert,
        fetchStationDisplayBoard,
        fetchTrainStops,
        fetchTrainDelays,
        fetchTrainInventory,
        fetchOTPMetrics,
        fetchEnergyMetrics,
        fetchPostMortemReport,
        fetchSimulationsFromBackend
      }}
    >
      {children}
    </SimulationContext.Provider>
  );
};
