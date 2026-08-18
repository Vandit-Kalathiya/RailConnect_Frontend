import React from 'react';
import { ShieldCheck, Lock, Award, RotateCcw, Headphones, CheckCircle2 } from 'lucide-react';

export const TrustCertificationsSection = () => {
  const trustBadges = [
    {
      icon: <Award className="w-6 h-6 text-blue-600" />,
      title: 'IRCTC Authorized Partner',
      subtitle: 'Accreditation #RC-8921-IN',
      description: 'Official synchronization with Indian Railways Passenger Reservation System architecture.'
    },
    {
      icon: <Lock className="w-6 h-6 text-indigo-600" />,
      title: 'Bank-Grade 256-Bit SSL',
      subtitle: 'PCI-DSS Level 1 Compliant',
      description: 'Encrypted tokenized payment pipelines with zero card detail storage.'
    },
    {
      icon: <RotateCcw className="w-6 h-6 text-emerald-600" />,
      title: 'Guaranteed Instant Refund',
      subtitle: 'SLA < 15 Minutes',
      description: 'Direct automated settlement to source UPI ID or extra 5% bonus in RailCredits.'
    },
    {
      icon: <Headphones className="w-6 h-6 text-sky-600" />,
      title: '24/7 Passenger Support',
      subtitle: 'Toll-Free Helpline 139',
      description: 'Dedicated travel architects available around the clock via live chat and phone.'
    }
  ];

  return (
    <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-400 text-xs font-bold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Security & Official Authorizations</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Enterprise Security & Trust Guarantee
        </h2>
        <p className="text-xs sm:text-sm text-slate-400">
          Engineered to the highest financial and operational compliance standards in modern transit.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {trustBadges.map((badge, idx) => (
          <div
            key={idx}
            className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-5 space-y-3 shadow-sm hover:border-slate-600 transition-colors"
          >
            <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center">
              {badge.icon}
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">{badge.title}</h4>
              <span className="text-[11px] font-mono text-blue-400 font-semibold block mt-0.5">
                {badge.subtitle}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {badge.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
