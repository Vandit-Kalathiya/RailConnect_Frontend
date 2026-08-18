import React from 'react';
import { 
  Search, 
  Clock, 
  CreditCard, 
  QrCode, 
  ArrowRight, 
  ShieldCheck, 
  Sparkles,
  Zap 
} from 'lucide-react';

export const HowItWorksSection = () => {
  const steps = [
    {
      step: '01',
      title: 'Smart Search & ML Probability',
      description: 'Search any train route across India. Instantly view live seat availability with ML waitlist confirmation forecasting.',
      icon: <Search className="w-5 h-5 text-blue-600" />,
      badge: 'Sub-50ms Response'
    },
    {
      step: '02',
      title: '10-Min Coach Berth Lock',
      description: 'Select your preferred berth (Lower, Middle, Upper, Window) on our SVG schematic. We lock it on PRS for 10 minutes.',
      icon: <Clock className="w-5 h-5 text-indigo-600" />,
      badge: 'Guaranteed Berth'
    },
    {
      step: '03',
      title: 'Zero-Failure Instant Pay',
      description: 'Checkout seamlessly with UPI, RailCredits, or Cards with bank-grade 256-bit SSL encryption and free cancellation opt-in.',
      icon: <CreditCard className="w-5 h-5 text-emerald-600" />,
      badge: 'PCI-DSS Level 1'
    },
    {
      step: '04',
      title: 'Digital Ticket & Live Tracking',
      description: 'Receive your verified digital boarding pass with QR code, platform assignment notifications, and 15-minute instant refund assurance.',
      icon: <QrCode className="w-5 h-5 text-amber-600" />,
      badge: 'Real-time Alerts'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold shadow-2xs">
          <Zap className="w-3.5 h-3.5 text-emerald-600" />
          <span>Frictionless 4-Step Booking Engine</span>
        </div>

        <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          How RailConnect Delivers Unrivaled Speed
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
          From discovery to boarding, every step is optimized for zero latency, transparent pricing, and complete passenger peace of mind.
        </p>
      </div>

      {/* Steps Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {steps.map((s, idx) => (
          <div
            key={idx}
            className="bg-white border border-slate-200/90 hover:border-blue-400 rounded-3xl p-6 shadow-xs hover:shadow-md transition-all duration-200 space-y-4 flex flex-col justify-between group relative overflow-hidden"
          >
            {/* Top Accent Line */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center group-hover:scale-105 transition-transform shadow-2xs">
                  {s.icon}
                </div>
                <span className="font-mono text-xs font-extrabold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                  STEP {s.step}
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                {s.title}
              </h3>

              <p className="text-xs text-slate-600 leading-relaxed">
                {s.description}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                <Sparkles className="w-3 h-3 text-amber-500" />
                {s.badge}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
