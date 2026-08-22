import React from 'react';
import { useBooking } from '../../context/BookingContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Input, Select } from '../../components/ui/Input.jsx';
import { BOOKING_STEPS, BERTH_PREFERENCES, FOOD_PREFERENCES } from '../../constants/index.js';
import { 
  UserPlus, 
  Trash2, 
  Bookmark, 
  ArrowRight, 
  ArrowLeft, 
  ShieldCheck, 
  UserCheck,
  Check
} from 'lucide-react';

export const PassengerForm = () => {
  const {
    passengers,
    updatePassenger,
    addPassenger,
    removePassenger,
    autofillFromSaved,
    setCurrentStep
  } = useBooking();

  const { user } = useAuth();
  const savedPassengers = user?.savedPassengers || [];

  const handleContinue = (e) => {
    e.preventDefault();
    const hasEmpty = passengers.some((p) => !p.name || !p.age);
    if (hasEmpty) {
      alert('Please fill in complete name and age for all passengers.');
      return;
    }
    setCurrentStep(BOOKING_STEPS.FARE_REVIEW);
  };

  return (
    <form onSubmit={handleContinue} className="space-y-6">
      {/* 1-Click Saved Passenger Autofill Bar */}
      {savedPassengers.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-2.5 transition-colors">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
            <Bookmark className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>1-Click Saved Passenger Quick Select</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {savedPassengers.map((saved) => (
              <button
                key={saved.id}
                type="button"
                onClick={() => autofillFromSaved(saved)}
                className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
              >
                <UserCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>{saved.name} ({saved.age}y, {saved.gender?.charAt(0)})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Passenger Cards List */}
      <div className="space-y-4">
        {passengers.map((passenger, index) => (
          <div
            key={passenger.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4 transition-colors"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/70 text-blue-700 dark:text-blue-300 text-xs font-mono font-bold flex items-center justify-center">
                  {index + 1}
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Passenger {index + 1}
                </h4>
              </div>

              {passengers.length > 1 && (
                <button
                  type="button"
                  onClick={() => removePassenger(passenger.id)}
                  className="text-xs text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 font-semibold flex items-center gap-1 cursor-pointer p-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
              {/* Name */}
              <div className="sm:col-span-6">
                <Input
                  label="Full Name (as on Govt ID) *"
                  required
                  placeholder="e.g. Viraj Sharma"
                  value={passenger.name}
                  onChange={(e) => updatePassenger(passenger.id, 'name', e.target.value)}
                />
              </div>

              {/* Age */}
              <div className="sm:col-span-3">
                <Input
                  label="Age *"
                  type="number"
                  required
                  min="1"
                  max="120"
                  placeholder="e.g. 29"
                  value={passenger.age}
                  onChange={(e) => updatePassenger(passenger.id, 'age', e.target.value)}
                />
              </div>

              {/* Gender */}
              <div className="sm:col-span-3">
                <Select
                  label="Gender"
                  value={passenger.gender}
                  onChange={(e) => updatePassenger(passenger.id, 'gender', e.target.value)}
                  options={[
                    { value: 'MALE', label: 'Male' },
                    { value: 'FEMALE', label: 'Female' },
                    { value: 'TRANSGENDER', label: 'Transgender' }
                  ]}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 pt-1">
              {/* Berth Preference */}
              <div className="sm:col-span-6">
                <Select
                  label="Berth Preference"
                  value={passenger.berthPreference}
                  onChange={(e) => updatePassenger(passenger.id, 'berthPreference', e.target.value)}
                  options={Object.entries(BERTH_PREFERENCES).map(([k, v]) => ({
                    value: k,
                    label: v.label
                  }))}
                />
              </div>

              {/* Meal Preference */}
              <div className="sm:col-span-6">
                <Select
                  label="Catering Meal Preference"
                  value={passenger.foodPreference}
                  onChange={(e) => updatePassenger(passenger.id, 'foodPreference', e.target.value)}
                  options={Object.entries(FOOD_PREFERENCES).map(([k, v]) => ({
                    value: k,
                    label: v.label
                  }))}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Passenger Button */}
      {passengers.length < 6 && (
        <button
          type="button"
          onClick={addPassenger}
          className="w-full py-3.5 border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-blue-700 dark:text-blue-400 font-bold text-xs rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
        >
          <UserPlus className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span>+ Add Another Passenger (Up to 6 per ticket)</span>
        </button>
      )}

      {/* Bottom Sticky Action Bar */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
        <Button
          type="button"
          variant="ghost"
          size="md"
          onClick={() => setCurrentStep(BOOKING_STEPS.SEAT_SELECTION)}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
        >
          Back to Seat Map
        </Button>

        <Button
          type="submit"
          variant="primary"
          size="md"
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Review Fare & Itinerary
        </Button>
      </div>
    </form>
  );
};
