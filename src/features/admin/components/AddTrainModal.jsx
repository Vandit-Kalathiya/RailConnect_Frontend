import React from 'react';
import { Modal } from '../../../components/ui/Modal.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Select } from '../../../components/ui/Select.jsx';
import { STATIONS } from '../../../data/mockData.js';
import { Train, MapPin } from 'lucide-react';

export const AddTrainModal = ({
  isOpen,
  onClose,
  formData,
  setFormData,
  onSubmit
}) => {
  const trainTypeOptions = [
    { value: 'VANDE_BHARAT', label: 'Vande Bharat Express', badge: '160 km/h', sublabel: 'Semi-High Speed' },
    { value: 'TEJAS_EXPRESS', label: 'Tejas Express', badge: '130 km/h', sublabel: 'Premium Speed' },
    { value: 'RAJDHANI', label: 'Rajdhani Express', badge: 'Superfast', sublabel: 'National Capital Corridor' },
    { value: 'SHATABDI', label: 'Shatabdi Express', badge: 'Intercity', sublabel: 'Day Express' },
    { value: 'SUPERFAST', label: 'Superfast Express', sublabel: 'Standard Mail/Express' }
  ];

  const stationOptions = STATIONS.map((s) => ({
    value: s.code,
    label: `${s.city} - ${s.name}`,
    badge: s.code,
    sublabel: `${s.state} • ${s.platforms} Platforms`
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Train to National PRS Schedule"
      subtitle="Register new Vande Bharat or Express rake in database"
      size="lg"
    >
      <form onSubmit={onSubmit} className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Train Number (5 Digits)</label>
            <input
              type="text"
              required
              placeholder="e.g. 20901"
              value={formData.trainNumber}
              onChange={(e) => setFormData({ ...formData, trainNumber: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 outline-none focus:border-blue-600 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Train Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Vande Bharat Express"
              value={formData.trainName}
              onChange={(e) => setFormData({ ...formData, trainName: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 outline-none focus:border-blue-600 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800"
            />
          </div>

          <div>
            <Select
              label="Train Rake Type"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              options={trainTypeOptions}
              leftIcon={<Train className="w-4 h-4" />}
            />
          </div>

          <div>
            <Select
              label="Origin Station"
              value={formData.fromCode}
              onChange={(e) => setFormData({ ...formData, fromCode: e.target.value })}
              options={stationOptions}
              leftIcon={<MapPin className="w-4 h-4" />}
              searchable
            />
          </div>

          <div>
            <Select
              label="Destination Station"
              value={formData.toCode}
              onChange={(e) => setFormData({ ...formData, toCode: e.target.value })}
              options={stationOptions}
              leftIcon={<MapPin className="w-4 h-4" />}
              searchable
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Estimated Journey Duration</label>
            <input
              type="text"
              placeholder="e.g. 6h 30m"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 outline-none focus:border-blue-600 dark:focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Departure Time (24h)</label>
            <input
              type="time"
              value={formData.departureTime}
              onChange={(e) => setFormData({ ...formData, departureTime: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 outline-none focus:border-blue-600 dark:focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Arrival Time (24h)</label>
            <input
              type="time"
              value={formData.arrivalTime}
              onChange={(e) => setFormData({ ...formData, arrivalTime: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 outline-none focus:border-blue-600 dark:focus:border-blue-500"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
          <Button variant="ghost" size="sm" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" type="submit">
            Save & Publish Schedule
          </Button>
        </div>
      </form>
    </Modal>
  );
};
