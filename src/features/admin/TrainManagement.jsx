import { useState, useEffect } from 'react';
import { adminService } from '../../services/api/adminService.js';
import { trainService } from '../../services/api/train.service.js';
import { useNotification } from "../../context/useNotification.js";
import { Button } from '../../components/ui/Button.jsx';
import { TrainTable } from './components/TrainTable.jsx';
import { AddTrainModal } from './components/AddTrainModal.jsx';
import { Train, Plus, Search } from 'lucide-react';
import { isTrainDeparted } from '../../utils/validation/validators.js';

export const TrainManagement = () => {
  const { showToast } = useNotification();
  const [trains, setTrains] = useState([]);
  const [stations, setStations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    trainNumber: '',
    trainName: '',
    type: 'VANDE_BHARAT',
    fromCode: 'ADI',
    toCode: 'MMCT',
    departureTime: '08:00',
    arrivalTime: '14:30',
    duration: '6h 30m',
    runningDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
  });

  useEffect(() => {
    adminService.getTrains().then((res) => {
      setTrains(Array.isArray(res) ? res : res?.data || []);
    }).catch(() => setTrains([]));

    trainService.getStations().then((res) => {
      const list = Array.isArray(res) ? res : res?.data || [];
      setStations(list);
    }).catch(() => setStations([]));
  }, []);

  const [scheduleScope, setScheduleScope] = useState('ALL');

  const filtered = trains.filter((t) => {
    const matchesSearch =
      t.trainNumber?.includes(searchTerm) ||
      t.trainName?.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;

    if (scheduleScope === 'ALL') return true;
    const isDeparted = isTrainDeparted(t.departureTime, new Date().toISOString().split('T')[0]);
    if (scheduleScope === 'TODAY_DEPARTED') return isDeparted;
    if (scheduleScope === 'TODAY_ACTIVE') return !isDeparted;
    return true;
  });

  const handleCreateTrain = async (e) => {
    e.preventDefault();
    if (!formData.trainNumber || !formData.trainName) {
      showToast('error', 'Validation Error', 'Please provide train number and name.');
      return;
    }

    const fromStn = stations.find((s) => s.code === formData.fromCode) || {
      code: formData.fromCode,
      name: `${formData.fromCode} Junction`,
      city: formData.fromCode
    };
    const toStn = stations.find((s) => s.code === formData.toCode) || {
      code: formData.toCode,
      name: `${formData.toCode} Central`,
      city: formData.toCode
    };

    try {
      const res = await adminService.createTrain({
        trainNumber: formData.trainNumber,
        trainName: formData.trainName,
        type: formData.type,
        fromStation: fromStn,
        toStation: toStn,
        departureTime: formData.departureTime,
        arrivalTime: formData.arrivalTime,
        duration: formData.duration,
        runningDays: formData.runningDays,
        pantryAvailable: true,
        stops: [
          { stationCode: fromStn.code, stationName: fromStn.name, day: 1, arrivalTime: formData.departureTime, departureTime: formData.departureTime, haltMinutes: 0, distanceKm: 0, platform: '1' },
          { stationCode: toStn.code, stationName: toStn.name, day: 1, arrivalTime: formData.arrivalTime, departureTime: formData.arrivalTime, haltMinutes: 0, distanceKm: 500, platform: '2' }
        ]
      });

      const newTrain = res?.data || res;
      setTrains((prev) => [newTrain, ...prev]);
      showToast('success', 'Train Created', `${formData.trainName} (${formData.trainNumber}) added to catalog.`);
      setIsAddModalOpen(false);
    } catch (err) {
      showToast('error', 'Creation Failed', err?.message || 'Could not register train rake.');
    }
  };

  const handleToggleStatus = (train) => {
    showToast('info', 'Status Updated', `Train ${train.trainNumber} live telemetry sync refreshed.`);
  };

  return (
    <div className="space-y-6">
      {/* Action Header with Dynamic Search Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 dark:bg-blue-500 text-white flex items-center justify-center font-bold shadow-xs">
            <Train className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Active Rolling Stock & Train Catalog</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Total {trains.length} trains registered in live catalog</p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Filter by train # or name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-blue-600 dark:focus:border-blue-500 font-medium"
            />
          </div>
        </div>

        <Button
          variant="primary"
          onClick={() => setIsAddModalOpen(true)}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Add New Train
        </Button>
      </div>

      {/* Admin Schedule Scope Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Schedule Scope:</span>
        {[
          { id: 'ALL', label: 'All Catalog Trains' },
          { id: 'TODAY_ACTIVE', label: "Today's Active / Upcoming" },
          { id: 'TODAY_DEPARTED', label: "Today's Departed Trains" }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setScheduleScope(tab.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              scheduleScope === tab.id
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Enterprise Table Component */}
      <TrainTable trains={filtered} onToggleStatus={handleToggleStatus} />

      {/* Add Train Modal Component */}
      <AddTrainModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleCreateTrain}
        stations={stations}
      />
    </div>
  );
};

export default TrainManagement;
