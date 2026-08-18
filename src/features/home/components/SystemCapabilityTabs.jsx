import React, { useState } from 'react';
import { 
  Bot, 
  Sparkles, 
  Clock, 
  RotateCcw, 
  MapPin, 
  ShieldCheck, 
  TrendingUp, 
  CheckCircle2, 
  ArrowRight,
  Zap,
  Lock,
  Layers,
  Train
} from 'lucide-react';
import { Button } from '../../../components/ui/Button.jsx';
import { useUI } from '../../../context/UIContext.jsx';

export const SystemCapabilityTabs = () => {
  const { navigateTo } = useUI();
  const [activeTab, setActiveTab] = useState('AI_COPILOT');

  const capabilities = [
    {
      id: 'AI_COPILOT',
      title: 'AI Copilot & ML Forecaster',
      subtitle: '96.4% Waitlist Accuracy',
      icon: <Sparkles className="w-4 h-4 text-amber-500" />
    },
    {
      id: 'SEAT_LOCK',
      title: '10-Min Seat Hold Lock',
      subtitle: 'Authoritative Berth Lock',
      icon: <Clock className="w-4 h-4 text-blue-500" />
    },
    {
      id: 'REFUND_ENGINE',
      title: 'Instant Refund Engine',
      subtitle: 'Zero Clerkage Deductions',
      icon: <RotateCcw className="w-4 h-4 text-emerald-500" />
    },
    {
      id: 'PRS_TELEMETRY',
      title: 'Live PRS Telemetry',
      subtitle: 'Sub-Second Sync & Alerts',
      icon: <Zap className="w-4 h-4 text-sky-500" />
    }
  ];

  return (
    <div className="space-y-8">
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Core System Architecture & Innovation</span>
        </div>

        <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          How RailConnect Powers Every Journey
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
          Explore our proprietary infrastructure built from the ground up to eliminate booking anxiety, 
          prevent lost berths, and guarantee sub-second execution.
        </p>
      </div>

      {/* Interactive Tab Navigation */}
      <div className="flex items-center justify-start md:justify-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {capabilities.map((cap) => {
          const isActive = activeTab === cap.id;
          return (
            <button
              key={cap.id}
              type="button"
              onClick={() => setActiveTab(cap.id)}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl border transition-all shrink-0 text-left cursor-pointer ${
                isActive
                  ? 'bg-white border-blue-500 shadow-md ring-2 ring-blue-500/20'
                  : 'bg-white/60 hover:bg-white border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                isActive ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-500'
              }`}>
                {cap.icon}
              </div>
              <div>
                <span className={`text-xs font-bold block ${isActive ? 'text-slate-900' : 'text-slate-700'}`}>
                  {cap.title}
                </span>
                <span className="text-[10px] text-slate-400 font-medium block">
                  {cap.subtitle}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Dynamic Content Panel per Tab */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-lg relative overflow-hidden transition-all duration-300">
        {activeTab === 'AI_COPILOT' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">
                <Bot className="w-3.5 h-3.5 text-amber-600" />
                <span>Powered by Gemini 2.0 Flash + 10 Years PRS Dataset</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Predict Chart Confirmation with 96.4% Precision
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Never gamble on Waitlisted (WL) or RAC tickets. Our machine learning models evaluate seasonality, day-of-week cancellation rates, quota allocations, and historical chart preparation outcomes in real time.
              </p>

              <div className="space-y-2 pt-2 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Instant natural-language queries for Tatkal quota schedules & alternate trains</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Automated recommendation of highest on-time punctuality Vande Bharat rakes</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>1-click in-chat direct seat booking cards</span>
                </div>
              </div>

              <div className="pt-3">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => navigateTo('AI_COPILOT')}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Launch AI Travel Workspace
                </Button>
              </div>
            </div>

            {/* Interactive Preview Card */}
            <div className="lg:col-span-6 bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 shadow-inner">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 text-xs">
                <span className="font-mono font-bold text-slate-800">Gujarat Mail (12902) • WL 18</span>
                <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  94% High Confirmation
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span>ML Confidence Forecaster</span>
                  <span className="font-mono text-emerald-600 font-extrabold text-sm">94%</span>
                </div>
                <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-amber-500 via-emerald-500 to-teal-500 h-full rounded-full w-[94%]" />
                </div>
                <p className="text-[11px] text-slate-500 leading-tight">
                  Historical analysis: 94 out of 100 passengers with WL 18 on Friday departures get confirmed berths at chart preparation.
                </p>
              </div>

              <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-1.5 shadow-2xs">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">AI Copilot Recommendation:</span>
                <p className="italic text-slate-800">
                  "Book Class 3A with confidence, or choose Vande Bharat (20902) for 48 guaranteed confirmed Chair Car seats today."
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'SEAT_LOCK' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-xs font-bold">
                <Lock className="w-3.5 h-3.5 text-blue-600" />
                <span>Authoritative PRS Berth Reservation Guarantee</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                10-Minute Seat Hold Lock Engine
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Gone are the days when selected seats vanish while entering passenger names or OTPs. When you select a berth on our interactive coach schematic, we lock that berth on the live PRS gateway for 10 full minutes.
              </p>

              <div className="space-y-2 pt-2 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Visual coach schematics for 1A, 2A, 3A, CC, EC & Sleeper coaches</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Precise berth selection: Lower, Middle, Upper, Side Lower & Window seats</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Zero risk of duplicate concurrent allocation during checkout</span>
                </div>
              </div>

              <div className="pt-3">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => navigateTo('HOME')}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Try Interactive Coach Booking
                </Button>
              </div>
            </div>

            {/* Coach Map Demo Preview */}
            <div className="lg:col-span-6 bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3.5 shadow-inner">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-slate-800">Coach B2 (3A AC)</span>
                  <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded">64 Berths</span>
                </div>
                <div className="flex items-center gap-1 text-rose-600 font-mono font-bold text-xs bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                  <Clock className="w-3.5 h-3.5 animate-pulse" /> 09:42 Left
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-blue-600 text-white font-bold shadow-sm ring-2 ring-blue-400">
                  <span className="block text-[10px] opacity-80">LOWER</span>
                  <span className="font-mono text-sm">17</span>
                  <span className="text-[9px] block">LOCKED</span>
                </div>
                <div className="p-2.5 rounded-xl bg-blue-600 text-white font-bold shadow-sm ring-2 ring-blue-400">
                  <span className="block text-[10px] opacity-80">MIDDLE</span>
                  <span className="font-mono text-sm">18</span>
                  <span className="text-[9px] block">LOCKED</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 font-bold">
                  <span className="block text-[10px] text-slate-400">UPPER</span>
                  <span className="font-mono text-sm">19</span>
                  <span className="text-[9px] text-emerald-600 block">AVAILABLE</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-200 text-slate-400 font-medium">
                  <span className="block text-[10px]">SIDE LOW</span>
                  <span className="font-mono text-sm">20</span>
                  <span className="text-[9px] block">OCCUPIED</span>
                </div>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-slate-200 text-[11px] text-slate-600 flex items-center justify-between">
                <span>Berths 17 & 18 reserved for your checkout</span>
                <span className="font-bold text-blue-600">Guaranteed</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'REFUND_ENGINE' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                <RotateCcw className="w-3.5 h-3.5 text-emerald-600" />
                <span>Automated Instant UPI Settlement & 5% RailCredits Bonus</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Instant Zero-Deduction Cancellation Refunds
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Standard railway refunds take 5 to 7 banking days with heavy clerkage deductions. RailConnect processes automated refunds within 15 minutes directly to your source UPI or bank account.
              </p>

              <div className="space-y-2 pt-2 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Zero deduction protection option on all confirmed tickets</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Choose RailCredits to receive an additional 5% bonus wallet credit immediately</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Live step-by-step settlement tracker with bank UTR numbers</span>
                </div>
              </div>

              <div className="pt-3">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => navigateTo('HELP')}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  View Refund SLA Rules
                </Button>
              </div>
            </div>

            {/* Refund Speed Comparison Visual */}
            <div className="lg:col-span-6 bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 shadow-inner">
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-700 block">Settlement SLA Comparison:</span>
                
                {/* Legacy */}
                <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                  <div className="flex justify-between font-bold text-slate-500">
                    <span>Legacy Railway Portals</span>
                    <span className="text-rose-600">5 - 7 Days</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-rose-400 h-full w-[25%]" />
                  </div>
                </div>

                {/* RailConnect */}
                <div className="bg-emerald-50/80 p-3 rounded-xl border border-emerald-300 text-xs space-y-1">
                  <div className="flex justify-between font-bold text-emerald-900">
                    <span className="flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-emerald-600" />
                      RailConnect Instant Gateway
                    </span>
                    <span className="text-emerald-700 font-extrabold">&lt; 15 Minutes</span>
                  </div>
                  <div className="w-full bg-emerald-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-600 h-full w-[100%]" />
                  </div>
                </div>
              </div>

              <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-1">
                <div className="flex justify-between font-medium">
                  <span>Ticket Amount:</span>
                  <span className="font-mono font-bold text-slate-900">₹2,450</span>
                </div>
                <div className="flex justify-between font-medium text-emerald-600">
                  <span>RailCredits Bonus (+5%):</span>
                  <span className="font-mono font-bold">+₹122.50</span>
                </div>
                <div className="flex justify-between font-extrabold text-slate-900 pt-1 border-t border-slate-100">
                  <span>Instant Credit:</span>
                  <span className="font-mono text-emerald-600 font-bold">₹2,572.50</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'PRS_TELEMETRY' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 text-sky-800 border border-sky-200 text-xs font-bold">
                <Zap className="w-3.5 h-3.5 text-sky-600" />
                <span>Direct High-Speed Indian Railways Synchronizer</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Real-Time PRS Gateway Telemetry
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Direct integration with official PRS database nodes ensures sub-50ms live seat querying, instant platform allocation notifications, and real-time live journey tracking without stale cache.
              </p>

              <div className="space-y-2 pt-2 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Sub-second live seat count updates during peak Tatkal booking rushes</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Live departure platform numbers & coach positioning at all major junctions</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>99.98% gateway uptime backed by multi-region failover nodes</span>
                </div>
              </div>

              <div className="pt-3">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => navigateTo('PNR_STATUS')}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Track Live PNR Status
                </Button>
              </div>
            </div>

            {/* Live Telemetry Preview Card */}
            <div className="lg:col-span-6 bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3.5 shadow-inner">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="font-bold text-slate-900">Vande Bharat 20901</span>
                </div>
                <span className="font-mono text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                  ON-TIME (+0 min)
                </span>
              </div>

              <div className="bg-white p-3 rounded-xl border border-slate-200 text-xs space-y-2">
                <div className="flex justify-between items-center text-slate-500">
                  <span>Current Station:</span>
                  <span className="font-bold text-slate-900">Vadodara Junction (BRC)</span>
                </div>
                <div className="flex justify-between items-center text-slate-500">
                  <span>Assigned Departure Platform:</span>
                  <span className="font-bold text-blue-600 font-mono bg-blue-50 px-2 py-0.5 rounded">Platform 3</span>
                </div>
                <div className="flex justify-between items-center text-slate-500">
                  <span>Next Halt:</span>
                  <span className="font-bold text-slate-900">Surat (ST) • 09:27 AM</span>
                </div>
              </div>

              <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl text-[11px] text-blue-900 font-medium">
                Live PRS data packets synchronized 4 seconds ago.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
