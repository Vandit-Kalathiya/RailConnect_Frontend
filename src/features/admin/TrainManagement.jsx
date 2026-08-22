import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/api/adminService.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { STATIONS } from '../../data/mockData.js';
import { TrainTable } from './components/TrainTable.jsx';
import { AddTrainModal } from './components/AddTrainModal.jsx';
import { Train, Plus, Search } from 'lucide-react';

export const TrainManagement = () => {
  const { showToast } = useNotification();
  const [trains, setTrains] = useState([]);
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
    });
  }, []);

  const filtered = trains.filter(
    (t) =>
      t.trainNumber?.includes(searchTerm) ||
      t.trainName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateTrain = async (e) => {
    e.preventDefault();
    if (!formData.trainNumber || !formData.trainName) {
      showToast('error', 'Validation Error', 'Please provide train number and name.');
      return;
    }

    const fromStn = STATIONS.find((s) => s.code === formData.fromCode) || STATIONS[0];
    const toStn = STATIONS.find((s) => s.code === formData.toCode) || STATIONS[1];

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
  };

  const handleToggleStatus = (train) => {
    showToast('info', 'Status Updated', `Train ${train.trainNumber} live telemetry sync refreshed.`);
  };

  return (
    <div className="space-y-5">
      {/* Search & Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
        <div className="relative flex-1 max-w-sm w-full">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by train number or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2 outline-none focus:border-blue-600 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
          />
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setIsAddModalOpen(true)}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Add New Train
        </Button>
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
      />
    </div>
  );
};
