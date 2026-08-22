import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, Sparkles } from 'lucide-react';

export const HomeFAQSection = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      q: 'How does RailConnect guarantee a 10-Minute Seat Hold Lock?',
      a: 'When you click a berth on our interactive coach schematic, RailConnect places an authoritative temporary reservation lock directly onto the PRS gateway node for 10 minutes. This guarantees that concurrent users cannot book your selected berth while you enter passenger details and complete OTP payment.'
    },
    {
      q: 'How fast are instant cancellation refunds processed?',
      a: 'Refunds for eligible cancellations are executed automatically via our Instant Settlement Gateway directly to your original UPI ID or bank account in under 15 minutes. Alternatively, you can select RailConnect Credits to receive an instant refund plus an extra 5% bonus wallet balance with zero waiting time.'
    },
    {
      q: 'How does the AI Travel Copilot achieve 96.4% Waitlist confirmation accuracy?',
      a: 'Our machine learning models analyze over 10 years of historical Indian Railways chart preparation datasets, day-of-week passenger cancellation trends, festival quota surges, and seasonal occupancy patterns to forecast the exact probability of your RAC or Waitlisted ticket getting confirmed.'
    },
    {
      q: 'What are the Tatkal and Premium Tatkal quota booking timings?',
      a: 'Official Tatkal booking opens at 10:00 AM for AC classes (1A, 2A, 3A, 3E, CC, EC) and at 11:00 AM for Non-AC classes (Sleeper, Second Sitting) one day in advance of the actual journey departure date from origin station.'
    },
    {
      q: 'Can I select senior citizen lower berths automatically?',
      a: 'Yes. When entering passenger details with age 60+ for men or 45+ for women traveling solo, our intelligent seat allocation algorithm automatically prioritizes lower berth assignment under official railway quota rules.'
    }
  ];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Title */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-300 text-xs font-bold shadow-2xs">
          <HelpCircle className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span>Frequently Asked Questions</span>
        </div>

        <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Everything You Need to Know
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          Transparent answers about our booking engine, seat hold locks, and refund SLAs.
        </p>
      </div>

      {/* Accordion */}
      <div className="space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className={`rounded-2xl border transition-all overflow-hidden ${
                isOpen
                  ? 'bg-white dark:bg-slate-900 border-blue-400 dark:border-blue-500 shadow-md ring-1 ring-blue-500/20'
                  : 'bg-white/80 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-xs'
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 cursor-pointer"
              >
                <h4 className={`text-xs sm:text-sm font-bold ${isOpen ? 'text-blue-700 dark:text-blue-400' : 'text-slate-900 dark:text-white'}`}>
                  {faq.q}
                </h4>
                <div className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  isOpen ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                }`}>
                  {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {isOpen && (
                <div className="px-4 sm:px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 animate-fade-in">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
