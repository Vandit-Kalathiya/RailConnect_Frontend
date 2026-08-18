import React from 'react';
import { Modal } from '../../../components/ui/Modal.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { STATIONS } from '../../../data/mockData.js';

export const AddTrainModal = ({
  isOpen,
  onClose,
  formData,
  setFormData,
  onSubmit
}) => {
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
            <label className="block font-bold text-slate-700 mb-1">Train Number (5 Digits)</label>
            <input
              type="text"
              required
              placeholder="e.g. 20901"
              value={formData.trainNumber}
              onChange={(e) => setFormData({ ...formData, trainNumber: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none focus:border-blue-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Train Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Vande Bharat Express"
              value={formData.trainName}
              onChange={(e) => setFormData({ ...formData, trainName: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none focus:border-blue-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Train Rake Type</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none focus:border-blue-600"
            >
              <option value="VANDE_BHARAT">Vande Bharat Express (Semi-High Speed)</option>
              <option value="TEJAS_EXPRESS">Tejas Express</option>
              <option value="SUPERFAST">Superfast Express</option>
              <option value="RAJDHANI">Rajdhani Express</option>
              <option value="SHATABDI">Shatabdi Express</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Origin Station</label>
            <select
              value={formData.fromCode}
              onChange={(e) => setFormData({ ...formData, fromCode: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none focus:border-blue-600"
            >
              {STATIONS.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.city} - {s.name} ({s.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Destination Station</label>
            <select
              value={formData.toCode}
              onChange={(e) => setFormData({ ...formData, toCode: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none focus:border-blue-600"
            >
              {STATIONS.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.city} - {s.name} ({s.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Estimated Journey Duration</label>
            <input
              type="text"
              placeholder="e.g. 6h 30m"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Departure Time (24h)</label>
            <input
              type="time"
              value={formData.departureTime}
              onChange={(e) => setFormData({ ...formData, departureTime: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Arrival Time (24h)</label>
            <input
              type="time"
              value={formData.arrivalTime}
              onChange={(e) => setFormData({ ...formData, arrivalTime: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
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
