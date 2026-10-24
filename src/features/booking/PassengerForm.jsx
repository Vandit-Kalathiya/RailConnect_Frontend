import { useState } from "react";
import { useNavigate } from 'react-router-dom';
import { useBooking } from "../../context/useBooking.js";
import { useAuth } from "../../context/useAuth.js";
import { Button } from '../../components/ui/Button.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { BOOKING_STEPS, FOOD_PREFERENCES } from '../../constants/index.js';
import { UserPlus, Trash2, Bookmark, ArrowRight, ArrowLeft, UserCheck, HeartHandshake, Users, AlertCircle, Mail } from "lucide-react";

export const PassengerForm = () => {
  const {
    selectedTrain,
    selectedClass,
    passengers,
    updatePassenger,
    addPassenger,
    removePassenger,
    groupPreferences,
    updateGroupPreference,
    autofillFromSaved,
    setCurrentStep,
    changeTrain,
    searchParams
  } = useBooking();

  const navigate = useNavigate();
  const { user } = useAuth();
  const savedPassengers = user?.savedPassengers || [];
  const [validationError, setValidationError] = useState('');

  const isTatkal = searchParams.quota === 'TQ' || searchParams.quota === 'PT';
  const maxPassengerLimit = isTatkal ? 4 : 6;
  const isChairCar = selectedClass === 'CC' || selectedClass === 'EC' || selectedClass === '2S';

  // Berth preferences tailored to selected travel class
  const berthOptions = isChairCar
    ? [
        { value: 'NO_PREFERENCE', label: 'No Preference' },
        { value: 'WINDOW', label: 'Window Seat (Scenic View)', badge: 'Popular' },
        { value: 'AISLE', label: 'Aisle Seat (Easy Access)' }
      ]
    : [
        { value: 'NO_PREFERENCE', label: 'No Preference' },
        { value: 'LOWER', label: 'Lower Berth (LB)', badge: 'Senior Preferred' },
        { value: 'MIDDLE', label: 'Middle Berth (MB)' },
        { value: 'UPPER', label: 'Upper Berth (UB)' },
        { value: 'SIDE_LOWER', label: 'Side Lower (SL)' },
        { value: 'SIDE_UPPER', label: 'Side Upper (SU)' }
      ];

  const mealOptions = Object.entries(FOOD_PREFERENCES).map(([k, v]) => ({
    value: k,
    label: v.label
  }));

  const handleContinue = (e) => {
    e.preventDefault();
    setValidationError('');
    // Bounded contract checks: 1 to 6
    if (passengers.length === 0) {
      setValidationError('At least 1 passenger is required to proceed.');
      return;
    }

    if (passengers.length > maxPassengerLimit) {
      setValidationError(`Maximum of ${maxPassengerLimit} passengers allowed per ticket.`);
      return;
    }

    for (let i = 0; i < passengers.length; i++) {
      const p = passengers[i];
      if (!p.name || p.name.trim().length < 2) {
        setValidationError(`Passenger ${i + 1}: Please enter a valid full name (min 2 characters).`);
        return;
      }
      const ageNum = Number(p.age);
      if (!p.age || isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
        setValidationError(`Passenger ${i + 1}: Please enter a valid age between 1 and 120.`);
        return;
      }
    }

    if (!groupPreferences.contactEmail || !groupPreferences.contactEmail.includes('@')) {
      setValidationError('Please provide a valid contact email for e-ticket delivery.');
      return;
    }

    if (!groupPreferences.contactPhone || groupPreferences.contactPhone.trim().length < 8) {
      setValidationError('Please provide a valid contact mobile number for PRS SMS alerts.');
      return;
    }

    setCurrentStep(BOOKING_STEPS.FARE_REVIEW);
  };

  /**
   * Leaves this train and returns to the results list to pick another service.
   *
   * `changeTrain` clears the train-specific state (and the countdown that belonged to it) while
   * keeping the search and the entered passengers, then the router returns to the results page.
   * Navigating here is essential: setting the step alone is invisible on this screen, because
   * `BOOKING_STEPS.SEARCH` is rendered by the same Passenger Details branch.
   */
  const handleChangeTrain = () => {
    changeTrain();
    navigate('/search');
  };

  return (
    <form onSubmit={handleContinue} className="space-y-6">
      {/* Journey Banner Info */}
      <div className="bg-gradient-to-r from-teal-800 via-teal-900 to-slate-900 rounded-3xl p-5 text-white shadow-lg shadow-teal-950/30 border border-teal-700/40 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-300 block">
            Step 1 of 2: Passenger Preferences & Allocation Modeling
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold mt-0.5">
            {selectedTrain?.trainName || 'Selected Train'} ({selectedTrain?.trainNumber || '12952'})
          </h2>
          <p className="text-xs text-teal-100/90 mt-0.5">
            Class: <strong className="font-bold text-white">{selectedClass}</strong> • Quota: <strong className="font-bold text-white">{searchParams.quota}</strong> • Date: <strong className="font-bold text-white tabular-nums">{searchParams.journeyDate}</strong>
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/20 text-right">
          <span className="text-[11px] text-teal-200 block">Allocated Passengers</span>
          <span className="font-mono text-base font-extrabold tabular-nums">{passengers.length} / {maxPassengerLimit} Max</span>
        </div>
      </div>

      {/* Defensive Validation Alert Modal / Banner */}
      {validationError && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/80 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-2.5 animate-shake">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
          <span>{validationError}</span>
        </div>
      )}

      {/* 1-Click Saved Passenger Autofill Bar */}
      {savedPassengers.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-2.5 transition-colors">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
            <div className="flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>1-Click Saved Passenger Quick Select</span>
            </div>
            <span className="text-[10px] text-slate-400">Click to import instantly</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {savedPassengers.map((saved) => (
              <button
                key={saved.id || saved.name}
                type="button"
                onClick={() => autofillFromSaved(saved)}
                disabled={passengers.length >= maxPassengerLimit}
                className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/60 border border-slate-200 dark:border-slate-700 hover:border-teal-300 dark:hover:border-teal-600 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs disabled:opacity-50 disabled:cursor-not-allowed tabular-nums"
              >
                <UserCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>{saved.name || saved.fullName} ({saved.age}y, {saved.gender?.charAt(0)})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Passenger Configuration Cards List */}
      <div className="space-y-4">
        {passengers.map((passenger, index) => (
          <div
            key={passenger.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4 transition-colors"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-teal-100 dark:bg-teal-900/70 text-teal-800 dark:text-teal-200 text-xs font-mono font-bold flex items-center justify-center">
                  {index + 1}
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Passenger {index + 1}
                </h4>
                {passenger.isSeniorCitizen && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-900">
                    Senior Citizen Priority
                  </span>
                )}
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
              {/* Full Name */}
              <div className="sm:col-span-6">
                <Input
                  label="Full Name (as per Govt ID) *"
                  required
                  placeholder="e.g. Vandit Kalathiya"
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
                  placeholder="e.g. 28"
                  value={passenger.age}
                  onChange={(e) => updatePassenger(passenger.id, 'age', e.target.value)}
                />
              </div>

              {/* Gender */}
              <div className="sm:col-span-3">
                <Select
                  label="Gender *"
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
                  options={berthOptions}
                />
              </div>

              {/* Food Preference */}
              <div className="sm:col-span-6">
                <Select
                  label="Catering Meal Preference"
                  value={passenger.foodPreference}
                  onChange={(e) => updatePassenger(passenger.id, 'foodPreference', e.target.value)}
                  options={mealOptions}
                />
              </div>
            </div>

            {/* Accessibility & Senior Priority Checkbox */}
            <div className="pt-2">
              <label className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 cursor-pointer hover:bg-slate-100/80 dark:hover:bg-slate-800 transition-colors select-none">
                <input
                  type="checkbox"
                  checked={passenger.isSeniorCitizen || passenger.isDifferentlyAbled}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    updatePassenger(passenger.id, 'isSeniorCitizen', checked);
                    updatePassenger(passenger.id, 'isDifferentlyAbled', checked);
                    if (checked && !isChairCar) {
                      updatePassenger(passenger.id, 'berthPreference', 'LOWER');
                    }
                  }}
                  className="w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500"
                />
                <div className="text-xs">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <HeartHandshake className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                    Senior Citizen / Differently-Abled Accessibility Priority
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                    Locks Lower Berth (LB) priority in the Intelligent Allocation Engine.
                  </span>
                </div>
              </label>
            </div>
          </div>
        ))}
      </div>

      {/* Add Passenger Button (Strict Bounded Contract 1 to 6) */}
      {passengers.length < maxPassengerLimit ? (
        <button
          type="button"
          onClick={addPassenger}
          className="w-full py-3.5 border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-teal-500 dark:hover:border-teal-400 bg-white dark:bg-slate-900 hover:bg-teal-50/50 dark:hover:bg-teal-950/30 text-teal-700 dark:text-teal-400 font-bold text-xs rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
        >
          <UserPlus className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <span>+ Add Another Passenger ({passengers.length}/{maxPassengerLimit} added)</span>
        </button>
      ) : (
        <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 text-xs text-center font-bold">
          Maximum of {maxPassengerLimit} passengers limit reached for this reservation.
        </div>
      )}

      {/* Group Booking & Constraint Rules */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4 transition-colors">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
          <Users className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <span>Intelligent Allocation & Grouping Preferences</span>
        </div>

        <div className="space-y-3">
          {/* Keep Together Toggle */}
          <label className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 cursor-pointer hover:bg-slate-100/80 dark:hover:bg-slate-800 transition-colors">
            <input
              type="checkbox"
              checked={groupPreferences.keepTogether}
              onChange={(e) => updateGroupPreference('keepTogether', e.target.checked)}
              className="w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500 mt-0.5"
            />
            <div>
              <span className="text-xs font-bold text-slate-900 dark:text-white block">
                Keep Group Together in Same Coach / Coupe (Hard Constraint)
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                The seat allocation engine guarantees clustering berths within the same bay or contiguous cabin.
              </span>
            </div>
          </label>

          {/* Book only if confirmed berths allocated */}
          <label className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 cursor-pointer hover:bg-slate-100/80 dark:hover:bg-slate-800 transition-colors">
            <input
              type="checkbox"
              checked={groupPreferences.bookOnlyIfConfirmed}
              onChange={(e) => updateGroupPreference('bookOnlyIfConfirmed', e.target.checked)}
              className="w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500 mt-0.5"
            />
            <div>
              <span className="text-xs font-bold text-slate-900 dark:text-white block">
                Book only if Confirmed (CNF) berths are allocated
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Do not issue ticket if allocation drops to RAC or Waitlist status.
              </span>
            </div>
          </label>

          {/* Auto-upgrade class */}
          <label className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 cursor-pointer hover:bg-slate-100/80 dark:hover:bg-slate-800 transition-colors">
            <input
              type="checkbox"
              checked={groupPreferences.autoUpgradeClass}
              onChange={(e) => updateGroupPreference('autoUpgradeClass', e.target.checked)}
              className="w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500 mt-0.5"
            />
            <div>
              <span className="text-xs font-bold text-slate-900 dark:text-white block">
                Consider for Free IRCTC Class Auto-Upgrade
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Eligible for free automated upgrade to higher class (e.g. 3A to 2A) during chart preparation if seats are vacant.
              </span>
            </div>
          </label>
        </div>
      </div>

      {/* Contact Details & Notification Channels */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4 transition-colors">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
          <Mail className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <span>Contact Information & Notification Alerts</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="Email Address (for E-Ticket PDF) *"
            type="email"
            required
            value={groupPreferences.contactEmail}
            onChange={(e) => updateGroupPreference('contactEmail', e.target.value)}
            placeholder="e.g. user@example.com"
          />

          <Input
            label="Mobile Number (for PRS SMS & OTP) *"
            type="tel"
            required
            value={groupPreferences.contactPhone}
            onChange={(e) => updateGroupPreference('contactPhone', e.target.value)}
            placeholder="e.g. +91 98765 43210"
          />
        </div>

        <div className="flex flex-wrap gap-4 pt-1 text-xs">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={groupPreferences.receiveWhatsAppAlerts}
              onChange={(e) => updateGroupPreference('receiveWhatsAppAlerts', e.target.checked)}
              className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500"
            />
            <span className="text-slate-700 dark:text-slate-300 font-medium">Send Live PNR Updates on WhatsApp</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={groupPreferences.receiveSmsAlerts}
              onChange={(e) => updateGroupPreference('receiveSmsAlerts', e.target.checked)}
              className="w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500"
            />
            <span className="text-slate-700 dark:text-slate-300 font-medium">Send Free SMS Dispatch Alerts</span>
          </label>
        </div>
      </div>

      {/* Bottom Sticky Action Bar */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
        <Button
          type="button"
          variant="ghost"
          size="md"
          onClick={handleChangeTrain}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
        >
          Change Train
        </Button>

        <Button
          type="submit"
          variant="primary"
          size="md"
          rightIcon={<ArrowRight className="w-4 h-4" />}
          className="shadow-lg shadow-teal-700/20 font-bold"
        >
          Continue to Fare Review & AI Forecast
        </Button>
      </div>
    </form>
  );
};

export default PassengerForm;
