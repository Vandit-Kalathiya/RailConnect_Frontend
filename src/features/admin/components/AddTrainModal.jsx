import { useState, useEffect, useMemo } from 'react';
import { Modal } from '../../../components/ui/Modal.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Select } from '../../../components/ui/Select.jsx';
import { adminService } from '../../../services/api/adminService.js';
import {
  TRAIN_TYPES,
  TRAIN_TYPE_METADATA,
  DEFAULT_RAKE_TEMPLATES,
  buildReturnTrainSchedule
} from '../../../types/railconnect.js';
import {
  Train,
  Plus,
  Trash2,
  Repeat,
  Calendar,
  Layers,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Info
} from 'lucide-react';

export const AddTrainModal = ({
  isOpen,
  onClose,
  onTrainCreated,
  stations = []
}) => {
  const [rakeTemplates, setRakeTemplates] = useState(DEFAULT_RAKE_TEMPLATES);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [successResponse, setSuccessResponse] = useState(null);

  // Form State
  const [trainNumber, setTrainNumber] = useState('20901');
  const [trainName, setTrainName] = useState('Mumbai - Gandhinagar Vande Bharat Express');
  const [trainType, setTrainType] = useState('VANDE_BHARAT');
  const [sourceCode, setSourceCode] = useState('MMCT');
  const [destinationCode, setDestinationCode] = useState('GNC');
  const [selectedRakeCode, setSelectedRakeCode] = useState('VANDE_BHARAT_16');
  const [inventoryDaysAhead, setInventoryDaysAhead] = useState(60);

  // Running days
  const allDays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const [selectedDays, setSelectedDays] = useState(['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']);

  // Auto Return Train Pair toggle
  const [createReturnTrain, setCreateReturnTrain] = useState(true);
  const [returnTrainNumber, setReturnTrainNumber] = useState('20902');
  const [returnTrainName, setReturnTrainName] = useState('Gandhinagar - Mumbai Vande Bharat Express');
  const [returnDepartureTime, setReturnDepartureTime] = useState('14:05');

  // Schedule Stops
  const [stops, setStops] = useState([
    { stationCode: 'MMCT', arrivalTime: '', departureTime: '06:00', haltDurationMinutes: 0, distanceFromSourceKm: 0, platformNumber: '1', dayNumber: 1 },
    { stationCode: 'ST', arrivalTime: '08:25', departureTime: '08:28', haltDurationMinutes: 3, distanceFromSourceKm: 263, platformNumber: '1', dayNumber: 1 },
    { stationCode: 'BRC', arrivalTime: '09:56', departureTime: '09:59', haltDurationMinutes: 3, distanceFromSourceKm: 392, platformNumber: '2', dayNumber: 1 },
    { stationCode: 'ADI', arrivalTime: '11:25', departureTime: '11:30', haltDurationMinutes: 5, distanceFromSourceKm: 491, platformNumber: '1', dayNumber: 1 },
    { stationCode: 'GNC', arrivalTime: '12:25', departureTime: '', haltDurationMinutes: 0, distanceFromSourceKm: 522, platformNumber: '1', dayNumber: 1 }
  ]);

  // Active section tab: 'RAKE' | 'SCHEDULE' | 'RETURN'
  const [activeStep, setActiveStep] = useState('RAKE');

  // Load rake templates on modal open
  useEffect(() => {
    if (!isOpen) return;

    setLoadingTemplates(true);
    adminService.getRakeTemplates()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setRakeTemplates(data);
        }
      })
      .catch((err) => {
        console.warn('Could not fetch rake templates:', err);
      })
      .finally(() => setLoadingTemplates(false));
  }, [isOpen]);

  const activeRake = useMemo(() => {
    return rakeTemplates.find((r) => r.code === selectedRakeCode) || rakeTemplates[0] || DEFAULT_RAKE_TEMPLATES[0];
  }, [rakeTemplates, selectedRakeCode]);

  const handleSourceChange = (code) => {
    setSourceCode(code);
    setStops((prev) => {
      if (!prev || prev.length === 0) return prev;
      const next = [...prev];
      next[0] = { ...next[0], stationCode: code };
      return next;
    });
  };

  const handleDestinationChange = (code) => {
    setDestinationCode(code);
    setStops((prev) => {
      if (!prev || prev.length === 0) return prev;
      const next = [...prev];
      next[next.length - 1] = { ...next[next.length - 1], stationCode: code };
      return next;
    });
  };

  const handleModalClose = () => {
    setSuccessResponse(null);
    setErrorText('');
    onClose();
  };

  const handleDayToggle = (day) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleAddStop = () => {
    setStops((prev) => {
      const last = prev[prev.length - 1];
      const secondLast = prev[prev.length - 2] || prev[0];
      const newStop = {
        stationCode: stations.find((s) => s.code !== sourceCode && s.code !== destinationCode)?.code || 'BVI',
        arrivalTime: '07:15',
        departureTime: '07:17',
        haltDurationMinutes: 2,
        distanceFromSourceKm: Math.round(((secondLast.distanceFromSourceKm || 0) + (last.distanceFromSourceKm || 500)) / 2),
        platformNumber: '1',
        dayNumber: 1
      };
      // Insert right before destination
      const updated = [...prev];
      updated.splice(prev.length - 1, 0, newStop);
      return updated;
    });
  };

  const handleRemoveStop = (index) => {
    if (stops.length <= 2) return; // Must have at least origin and destination
    setStops((prev) => prev.filter((_, i) => i !== index));
  };

  const handleStopChange = (index, field, value) => {
    setStops((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorText('');

    if (!trainNumber.trim() || !trainName.trim()) {
      setErrorText('Please specify train number and name.');
      return;
    }

    if (createReturnTrain && (!returnTrainNumber.trim() || !returnTrainName.trim())) {
      setErrorText('Please specify return train number and name.');
      return;
    }

    if (selectedDays.length === 0) {
      setErrorText('Select at least one day of run.');
      return;
    }

    // Prepare full schedules payload
    const formattedSchedules = stops.map((s, idx) => ({
      stationCode: s.stationCode,
      stopNumber: idx + 1,
      arrivalTime: idx === 0 ? null : (s.arrivalTime || null),
      departureTime: idx === stops.length - 1 ? null : (s.departureTime || null),
      haltDurationMinutes: Number(s.haltDurationMinutes) || 0,
      distanceFromSourceKm: Number(s.distanceFromSourceKm) || 0,
      dayNumber: Number(s.dayNumber) || 1,
      platformNumber: String(s.platformNumber || '1')
    }));

    const payload = {
      trainNumber: trainNumber.trim(),
      trainName: trainName.trim(),
      trainType,
      sourceStationCode: sourceCode,
      destinationStationCode: destinationCode,
      runsOnDays: selectedDays.join(','),
      rakeTemplateCode: activeRake.code,
      inventoryDaysAhead: Number(inventoryDaysAhead) || 60,
      createReturnTrain: Boolean(createReturnTrain),
      returnTrainNumber: createReturnTrain ? returnTrainNumber.trim() : undefined,
      returnTrainName: createReturnTrain ? returnTrainName.trim() : undefined,
      returnDepartureTime: createReturnTrain ? returnDepartureTime : undefined,
      schedules: formattedSchedules
    };

    setIsSubmitting(true);
    try {
      const response = await adminService.createFullTrain(payload);
      const data = response?.data || response;
      setSuccessResponse(data);
      if (onTrainCreated) {
        onTrainCreated(data);
      }
    } catch (err) {
      setErrorText(err?.message || 'Failed to create train rake and rolling inventory.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const stationOptions = stations.map((s) => ({
    value: s.code,
    label: `${s.code} • ${s.city || s.name}`,
    badge: s.code,
    sublabel: s.name
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleModalClose}
      title="Train Provisioning & Rake Builder"
      subtitle="Register complete trainset, configure rolling inventory, and auto-generate return train pair"
      size="xl"
    >
      {successResponse ? (
        <div className="py-6 px-2 space-y-5 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto ring-8 ring-emerald-50 dark:ring-emerald-900/30">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 uppercase tracking-wider inline-block">
              Rolling Stock Primed &amp; Activated
            </span>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-2">
              {trainName} ({trainNumber}) Registered
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1">
              Train rake, coach inventory layouts, and PRS schedule have been initialized into the National Train Catalog.
            </p>
          </div>

          {/* Response Metrics Card */}
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 max-w-lg mx-auto grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Train ID</span>
              <span className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200 truncate block">
                {successResponse.trainId || `TRN-${trainNumber}`}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Coaches</span>
              <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 block">
                {successResponse.totalCoaches || activeRake.totalCoaches} Rakes
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Capacity</span>
              <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 block">
                {successResponse.totalCapacity || activeRake.totalCapacity} Seats
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Inventory</span>
              <span className="text-xs font-mono font-bold text-purple-600 dark:text-purple-400 block">
                {successResponse.inventoryDaysGenerated || inventoryDaysAhead} Days
              </span>
            </div>
          </div>

          {createReturnTrain && (
            <div className="p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-xl text-xs text-blue-800 dark:text-blue-200 flex items-center justify-center gap-2 max-w-lg mx-auto">
              <Repeat className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>
                Return Train <strong>{returnTrainNumber}</strong> ({returnTrainName}) created with reversed timetable!
              </span>
            </div>
          )}

          <div className="pt-2 flex justify-center gap-3">
            <Button
              variant="primary"
              onClick={onClose}
              leftIcon={<CheckCircle2 className="w-4 h-4" />}
            >
              Done &amp; Return to Catalog
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5 text-xs">
          {errorText && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 rounded-xl text-rose-700 dark:text-rose-300 font-medium">
              {errorText}
            </div>
          )}

          {/* Step Pill Navigation */}
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            {[
              { id: 'RAKE', label: '1. Identity & Rake Template', icon: Layers },
              { id: 'SCHEDULE', label: '2. Route & Stops Timetable', icon: Clock },
              { id: 'RETURN', label: '3. Return Train Pair', icon: Repeat }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeStep === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveStep(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* ──────────────── TAB 1: RAKE & IDENTIFICATION ──────────────── */}
          {activeStep === 'RAKE' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Train Number (5 Digits) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={5}
                    value={trainNumber}
                    onChange={(e) => setTrainNumber(e.target.value)}
                    placeholder="e.g. 20901"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 font-mono font-bold outline-none focus:border-blue-600"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Train Service Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={trainName}
                    onChange={(e) => setTrainName(e.target.value)}
                    placeholder="e.g. Mumbai - Gandhinagar Vande Bharat Express"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 outline-none focus:border-blue-600 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Train Type</label>
                  <select
                    value={trainType}
                    onChange={(e) => setTrainType(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 outline-none focus:border-blue-600 font-medium"
                  >
                    {TRAIN_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {TRAIN_TYPE_METADATA[type]?.label || type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Origin Station</label>
                  <select
                    value={sourceCode}
                    onChange={(e) => handleSourceChange(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 outline-none focus:border-blue-600 font-mono font-bold"
                  >
                    {stationOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Destination Station</label>
                  <select
                    value={destinationCode}
                    onChange={(e) => handleDestinationChange(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 outline-none focus:border-blue-600 font-mono font-bold"
                  >
                    {stationOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Rake Template Selection */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <label className="block font-bold text-slate-800 dark:text-slate-200">
                    Standard Rake Template (Rolling Stock Config)
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Auto-provisions coach layout &amp; seat numbering
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {rakeTemplates.map((template) => {
                    const isSelected = selectedRakeCode === template.code;
                    return (
                      <div
                        key={template.code}
                        onClick={() => setSelectedRakeCode(template.code)}
                        className={`p-3 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-600 dark:border-blue-500 shadow-xs ring-1 ring-blue-500/30'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-slate-900 dark:text-white">{template.name}</span>
                            <span className="text-[10px] font-mono font-bold text-blue-600 dark:text-blue-400">
                              {template.totalCoaches} Rakes
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                            {template.description}
                          </p>
                        </div>

                        <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[10px] font-mono">
                          <span className="text-slate-600 dark:text-slate-300 font-bold">
                            {template.totalCapacity} Total Seats
                          </span>
                          <span className="text-slate-400">
                            {Object.entries(template.classBreakdown || {})
                              .map(([cls, count]) => `${count}×${cls}`)
                              .join(' ')}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Rolling Inventory Advance Horizon Slider */}
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-purple-500" />
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      Rolling Inventory Generation Horizon
                    </span>
                  </div>
                  <span className="font-mono font-black text-blue-600 dark:text-blue-400 text-xs">
                    {inventoryDaysAhead} Days Ahead
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={120}
                  step={5}
                  value={inventoryDaysAhead}
                  onChange={(e) => setInventoryDaysAhead(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <p className="text-[10px] text-slate-400">
                  Pre-generates coach seat availability matrices in the Train Catalog database for booking up to {inventoryDaysAhead} days in advance.
                </p>
              </div>

              {/* Running Days of Week */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700 dark:text-slate-300">Days of Operation</label>
                  <div className="flex items-center gap-2 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setSelectedDays([...allDays])}
                      className="text-blue-600 dark:text-blue-400 hover:underline font-bold cursor-pointer"
                    >
                      Daily
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={() => setSelectedDays(['MON', 'TUE', 'WED', 'THU', 'FRI'])}
                      className="text-blue-600 dark:text-blue-400 hover:underline font-bold cursor-pointer"
                    >
                      Weekdays
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {allDays.map((day) => {
                    const active = selectedDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => handleDayToggle(day)}
                        className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          active
                            ? 'bg-blue-600 text-white shadow-2xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ──────────────── TAB 2: SCHEDULE & STOPS ──────────────── */}
          {activeStep === 'SCHEDULE' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-white">Route Stops &amp; Station Timetable</h4>
                  <p className="text-[11px] text-slate-400">Configure halt durations, arrival and departure timings</p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={handleAddStop}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                >
                  Add Intermediate Stop
                </Button>
              </div>

              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                <div className="max-h-[320px] overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-500 font-bold border-b border-slate-200 dark:border-slate-700">
                      <tr>
                        <th className="p-2.5">#</th>
                        <th className="p-2.5">Station</th>
                        <th className="p-2.5">Arrival</th>
                        <th className="p-2.5">Departure</th>
                        <th className="p-2.5">Halt (m)</th>
                        <th className="p-2.5">Dist (km)</th>
                        <th className="p-2.5">Plat.</th>
                        <th className="p-2.5 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {stops.map((stop, idx) => {
                        const isSource = idx === 0;
                        const isDest = idx === stops.length - 1;

                        return (
                          <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="p-2 font-mono font-bold text-slate-400">{idx + 1}</td>
                            <td className="p-2 min-w-[120px]">
                              {isSource || isDest ? (
                                <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                                  {stop.stationCode} {isSource ? '(Origin)' : '(Terminus)'}
                                </span>
                              ) : (
                                <select
                                  value={stop.stationCode}
                                  onChange={(e) => handleStopChange(idx, 'stationCode', e.target.value)}
                                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-1 text-xs font-mono font-bold"
                                >
                                  {stationOptions.map((s) => (
                                    <option key={s.value} value={s.value}>
                                      {s.value}
                                    </option>
                                  ))}
                                </select>
                              )}
                            </td>
                            <td className="p-2">
                              {isSource ? (
                                <span className="text-slate-400 font-mono text-[11px]">—</span>
                              ) : (
                                <input
                                  type="time"
                                  value={stop.arrivalTime}
                                  onChange={(e) => handleStopChange(idx, 'arrivalTime', e.target.value)}
                                  className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-1 text-xs font-mono"
                                  required={!isSource}
                                />
                              )}
                            </td>
                            <td className="p-2">
                              {isDest ? (
                                <span className="text-slate-400 font-mono text-[11px]">—</span>
                              ) : (
                                <input
                                  type="time"
                                  value={stop.departureTime}
                                  onChange={(e) => handleStopChange(idx, 'departureTime', e.target.value)}
                                  className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-1 text-xs font-mono"
                                  required={!isDest}
                                />
                              )}
                            </td>
                            <td className="p-2">
                              <input
                                type="number"
                                min={0}
                                max={60}
                                value={stop.haltDurationMinutes}
                                onChange={(e) => handleStopChange(idx, 'haltDurationMinutes', e.target.value)}
                                className="w-14 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-1 text-xs font-mono text-center"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="number"
                                min={0}
                                value={stop.distanceFromSourceKm}
                                onChange={(e) => handleStopChange(idx, 'distanceFromSourceKm', e.target.value)}
                                className="w-16 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-1 text-xs font-mono text-center"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="text"
                                maxLength={3}
                                value={stop.platformNumber}
                                onChange={(e) => handleStopChange(idx, 'platformNumber', e.target.value)}
                                className="w-12 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-1 text-xs font-mono text-center font-bold"
                              />
                            </td>
                            <td className="p-2 text-center">
                              {!isSource && !isDest && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveStop(idx)}
                                  className="text-slate-400 hover:text-rose-500 cursor-pointer p-1"
                                  title="Remove stop"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ──────────────── TAB 3: RETURN TRAIN PAIR ──────────────── */}
          {activeStep === 'RETURN' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Repeat className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-white">
                        Auto-create Return Train Pair (Section 3 Rec.)
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Automatically provisions reverse train rake, mirrored distances, and reverse schedule.
                      </p>
                    </div>
                  </div>

                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={createReturnTrain}
                      onChange={(e) => setCreateReturnTrain(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
                  </label>
                </div>

                {createReturnTrain && (
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-3 gap-3 animate-fade-in">
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Return Train Number *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={5}
                        value={returnTrainNumber}
                        onChange={(e) => setReturnTrainNumber(e.target.value)}
                        placeholder="e.g. 20902"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 font-mono font-bold outline-none focus:border-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Return Train Service Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={returnTrainName}
                        onChange={(e) => setReturnTrainName(e.target.value)}
                        placeholder="e.g. Gandhinagar - Mumbai Vande Bharat Express"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 outline-none focus:border-blue-600 font-medium"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Return Departure Time
                      </label>
                      <input
                        type="time"
                        value={returnDepartureTime}
                        onChange={(e) => setReturnDepartureTime(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 outline-none focus:border-blue-600 font-mono"
                      />
                    </div>

                    <div className="sm:col-span-3 p-3 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-xl text-slate-600 dark:text-slate-300 text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-blue-700 dark:text-blue-300 mb-1">
                        <Info className="w-3.5 h-3.5" />
                        <span>Reversed Route Preview:</span>
                      </div>
                      <span className="font-mono font-semibold">
                        {destinationCode} → {stops.slice(1, -1).reverse().map((s) => s.stationCode).join(' → ')} → {sourceCode}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div className="pt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              {activeStep !== 'RAKE' && (
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setActiveStep(activeStep === 'RETURN' ? 'SCHEDULE' : 'RAKE')}
                >
                  Previous
                </Button>
              )}
              {activeStep !== 'RETURN' && (
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => setActiveStep(activeStep === 'RAKE' ? 'SCHEDULE' : 'RETURN')}
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  Next: {activeStep === 'RAKE' ? 'Route Stops' : 'Return Pair'}
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" type="button" onClick={onClose}>
                Cancel
              </Button>
              <Button
                variant="primary"
                type="submit"
                isLoading={isSubmitting}
                leftIcon={<Train className="w-4 h-4" />}
              >
                Publish Train &amp; Inventory
              </Button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default AddTrainModal;
