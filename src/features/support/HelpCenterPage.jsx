import React, { useState } from 'react';
import { useUI } from '../../context/UIContext.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { 
  HelpCircle, 
  Sparkles, 
  Search, 
  MessageSquare, 
  Phone, 
  Mail, 
  ShieldCheck, 
  ChevronDown, 
  ChevronUp, 
  RotateCcw, 
  Ticket 
} from 'lucide-react';

export const HelpCenterPage = () => {
  const { navigateTo } = useUI();
  const [searchQuery, setSearchQuery] = useState('');
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      q: 'How does RailConnect calculate guaranteed cancellation refunds?',
      a: 'If cancelled 48+ hours before scheduled departure, standard flat clerkage charge (₹180 for 3A/CC, ₹240 for 2A/1A) is deducted and the remainder is refunded 100%. If you select RailConnect Credits, you get an additional 5% bonus credit instantly.'
    },
    {
      q: 'What is the 10-Minute Seat Hold Lock?',
      a: 'When you choose a berth on our interactive coach schematic, we lock that berth on the Indian Railways PRS architecture for 10 minutes. This guarantees no one else can book your selected seat while you enter passenger details and pay.'
    },
    {
      q: 'When do Tatkal and Premium Tatkal booking windows open?',
      a: 'Tatkal booking opens at 10:00 AM for AC classes (1A, 2A, 3A, 3E, CC, EC) and at 11:00 AM for Non-AC classes (SL, 2S) one day in advance of actual train departure date.'
    },
    {
      q: 'How does ML Waitlist confirmation probability prediction work?',
      a: 'Our machine learning models analyze 10+ years of historical IRCTC chart preparation trends, day-of-week seasonality, cancellation rates, and festival surges to calculate the exact probability of your waitlisted berth getting confirmed.'
    },
    {
      q: 'Can I book senior citizen lower berths automatically?',
      a: 'Yes, when entering passenger age 60+ for males or 45+ for solo females, our system automatically prioritizes Lower Berth allocation under the official Senior Citizen Quota.'
    }
  ];

  const filteredFaqs = faqs.filter(
    (f) =>
      f.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.a.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-20">
      {/* Header Banner */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-300 text-xs font-bold">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>24/7 Passenger Support & Travel Guide</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          How can we help with your journey today?
        </h1>

        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Find instant answers regarding ticket cancellations, refund SLAs, Tatkal quotas, and coach layouts.
        </p>

        {/* Search Bar */}
        <div className="relative max-w-md mx-auto pt-2">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-5 pointer-events-none" />
          <input
            type="text"
            placeholder="Search questions, refund policies, Tatkal rules..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 rounded-2xl pl-10 pr-4 py-3 text-xs font-medium outline-none focus:border-blue-600 dark:focus:border-blue-500 shadow-xs transition-all"
          />
        </div>
      </div>

      {/* 3 Quick Action Contact Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          onClick={() => navigateTo('AI_COPILOT')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-600 rounded-3xl p-5 shadow-xs hover:shadow-md transition-all cursor-pointer space-y-2 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5 text-amber-500" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">AI Travel Copilot Workspace</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Open full workspace with stored conversation history & live train cards.</p>
        </div>

        <div
          onClick={() => alert('Support helpline: 139 (Indian Railways) or +91 1800-111-139')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-3xl p-5 shadow-xs hover:shadow-md transition-all cursor-pointer space-y-2 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Phone className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">24x7 Rail Helpline</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Official toll-free priority line for passenger assistance.</p>
        </div>

        <div
          onClick={() => alert('Email support: support@railconnect.gov.in')}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-3xl p-5 shadow-xs hover:shadow-md transition-all cursor-pointer space-y-2 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Mail className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Email Grievance Desk</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Dedicated desk for complex refund and booking claims.</p>
        </div>
      </div>

      {/* FAQ Accordion Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4 transition-colors">
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          Frequently Asked Questions
        </h2>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {filteredFaqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={index} className="py-4 space-y-2">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  className="w-full flex items-center justify-between text-left text-xs sm:text-sm font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 ml-2" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 ml-2" />
                  )}
                </button>

                {isOpen && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1 animate-fade-in">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
