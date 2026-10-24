import { useState } from "react";
import { useAuth } from "../../context/useAuth.js";
import { Button } from '../../components/ui/Button.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { Input, Select } from '../../components/ui/Input.jsx';
import { BERTH_PREFERENCES } from "../../constants/index.js";
import { toast } from '../../utils/toast.js';
import { UserCheck, Plus, Trash2, User } from "lucide-react";
import { Stagger, StaggerItem, MotionCard } from '../../components/ui/Motion.jsx';
import { EmptyState } from '../../components/ui/SkeletonLoader.jsx';

export const SavedPassengersManager = () => {
  const { user, addSavedPassenger, removeSavedPassenger } = useAuth();
  const [passengers, setPassengers] = useState(user?.savedPassengers || []);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'MALE',
    berthPreference: 'LOWER',
    foodPreference: 'VEG',
    idType: 'AADHAAR',
    idNumber: ''
  });

  const handleAddPassenger = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.age) {
      toast.error('Validation Error', 'Please enter passenger name and age.');
      return;
    }

    const newPsg = {
      id: `PSG-${Date.now()}`,
      ...formData
    };

    setPassengers((prev) => [newPsg, ...prev]);
    if (addSavedPassenger) {
      await addSavedPassenger(newPsg);
    }
    toast.success('Passenger Saved', `${formData.name} added to saved co-travelers.`);
    setIsAddModalOpen(false);
    setFormData({
      name: '',
      age: '',
      gender: 'MALE',
      berthPreference: 'LOWER',
      foodPreference: 'VEG',
      idType: 'AADHAAR',
      idNumber: ''
    });
  };

  const handleRemove = async (id) => {
    const target = passengers.find((p) => p.id === id);
    setPassengers((prev) => prev.filter((p) => p.id !== id));
    if (removeSavedPassenger) {
      await removeSavedPassenger(id);
    }
    toast.info('Passenger Removed', `${target?.name || 'Co-traveler'} removed from saved profiles.`);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-5 transition-colors">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Saved Co-Travelers & Family Members
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Autofill passenger details in 1-click during high-speed Tatkal booking windows
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setIsAddModalOpen(true)}
          leftIcon={<Plus className="w-3.5 h-3.5" />}
        >
          Add Passenger
        </Button>
      </div>

      {passengers.length === 0 ? (
        <EmptyState
          icon={<User className="w-8 h-8" />}
          title="No Saved Co-Travelers"
          description="You haven't saved any family or co-traveler profiles yet. Add travelers to enable 1-click autofill during Tatkal and general bookings."
          actionText="Add Passenger"
          onAction={() => setIsAddModalOpen(true)}
          className="py-8 px-4"
        />
      ) : (
        <Stagger stagger={0.04} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {passengers.map((p) => (
            <StaggerItem key={p.id} className="h-full">
            <MotionCard
              className="h-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 rounded-2xl p-4 transition-all space-y-3 relative group"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-900/70 text-blue-700 dark:text-blue-300 font-bold flex items-center justify-center text-xs">
                    {p.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">{p.name}</h4>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">{p.age} yrs • {p.gender}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemove(p.id)}
                  className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-1 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  title="Remove"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="text-[11px] text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-200/80 dark:border-slate-700 space-y-1">
                <div className="flex justify-between">
                  <span>Berth Pref:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{p.berthPreference?.replace('_', ' ')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Meal Pref:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{p.foodPreference}</span>
                </div>
              </div>
            </MotionCard>
            </StaggerItem>
          ))}
        </Stagger>
      )}

      {/* Add Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Co-Traveler"
        subtitle="Save passenger profile for rapid 1-click booking checkout"
      >
        <form onSubmit={handleAddPassenger} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8">
              <Input
                label="Full Name *"
                required
                placeholder="e.g. Ananya Roy"
                value={formData.name}
                onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className="sm:col-span-4">
              <Input
                label="Age *"
                type="number"
                required
                min="1"
                max="120"
                placeholder="e.g. 26"
                value={formData.age}
                onChange={(e) => setFormData((p) => ({ ...p, age: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Gender"
              value={formData.gender}
              onChange={(e) => setFormData((p) => ({ ...p, gender: e.target.value }))}
              options={[
                { value: 'MALE', label: 'Male' },
                { value: 'FEMALE', label: 'Female' },
                { value: 'TRANSGENDER', label: 'Transgender' }
              ]}
            />
            <Select
              label="Berth Preference"
              value={formData.berthPreference}
              onChange={(e) => setFormData((p) => ({ ...p, berthPreference: e.target.value }))}
              options={Object.entries(BERTH_PREFERENCES).map(([k, v]) => ({
                value: k,
                label: v.label
              }))}
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button variant="ghost" size="sm" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Passenger
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
