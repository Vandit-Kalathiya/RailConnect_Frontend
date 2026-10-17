import { Modal } from '../../../components/ui/Modal.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Select } from '../../../components/ui/Select.jsx';
import { Train } from 'lucide-react';

export const AddTrainModal = ({
  isOpen,
  onClose,
  formData,
  setFormData,
  onSubmit,
  stations = []
}) => {
  const trainTypeOptions = [
    { value: 'VANDE_BHARAT', label: 'Vande Bharat Express', badge: '160 km/h', sublabel: 'Semi-High Speed' },
    { value: 'TEJAS_EXPRESS', label: 'Tejas Express', badge: '130 km/h', sublabel: 'Premium Speed' },
    { value: 'RAJDHANI', label: 'Rajdhani Express', badge: 'Superfast', sublabel: 'National Capital Corridor' },
    { value: 'SHATABDI', label: 'Shatabdi Express', badge: 'Intercity', sublabel: 'Day Express' },
    { value: 'SUPERFAST', label: 'Superfast Express', sublabel: 'Standard Mail/Express' }
  ];

  const stationOptions = stations.map((s) => ({
    value: s.code,
    label: `${s.city || s.name} - ${s.name}`,
    badge: s.code,
    sublabel: s.state ? `${s.state} • ${s.platforms || 0} Platforms` : s.name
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
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <Select
              label="Train Type"
              options={trainTypeOptions}
              value={formData.type}
              onChange={(val) => setFormData({ ...formData, type: val.target.value })}
            />
          </div>

          <div>
            <Select
              label="Origin Station"
              options={stationOptions}
              value={formData.fromCode}
              onChange={(val) => setFormData({ ...formData, fromCode: val.target.value })}
            />
          </div>

          <div>
            <Select
              label="Destination Station"
              options={stationOptions}
              value={formData.toCode}
              onChange={(val) => setFormData({ ...formData, toCode: val.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Departure Time</label>
            <input
              type="time"
              required
              value={formData.departureTime}
              onChange={(e) => setFormData({ ...formData, departureTime: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 outline-none focus:border-blue-600 dark:focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Arrival Time</label>
            <input
              type="time"
              required
              value={formData.arrivalTime}
              onChange={(e) => setFormData({ ...formData, arrivalTime: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 outline-none focus:border-blue-600 dark:focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Total Duration</label>
            <input
              type="text"
              required
              placeholder="e.g. 5h 25m"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 outline-none focus:border-blue-600 dark:focus:border-blue-500"
            />
          </div>
        </div>

        <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" leftIcon={<Train className="w-4 h-4" />}>
            Publish Train Rake
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default AddTrainModal;
