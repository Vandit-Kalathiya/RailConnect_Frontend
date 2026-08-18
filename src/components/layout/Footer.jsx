import React from 'react';
import { useUI } from '../../context/UIContext.jsx';
import { 
  Train, 
  ShieldCheck, 
  Zap, 
  CreditCard, 
  RotateCcw, 
  Phone, 
  Mail, 
  MapPin, 
  Sparkles,
  ExternalLink,
  Lock,
  Award
} from 'lucide-react';

export const Footer = () => {
  const { navigateTo } = useUI();

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 transition-colors shrink-0 mt-auto">
      {/* Top Value Assurance Banner */}
      <div className="border-b border-slate-800 bg-slate-950/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Official IRCTC Partner</h4>
                <p className="text-[11px] text-slate-400">Direct PRS gateway authentication</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Instant Refund Settlement</h4>
                <p className="text-[11px] text-slate-400">Direct UPI or 5% bonus credits</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Bank-Grade 256-Bit SSL</h4>
                <p className="text-[11px] text-slate-400">PCI-DSS Level 1 payment security</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">AI Confirmation Engine</h4>
                <p className="text-[11px] text-slate-400">96%+ ML waitlist forecasting</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Column 1: Brand & Bio */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-blue-500 to-sky-400 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                <Train className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold text-lg tracking-tight text-white">
                  Rail<span className="text-blue-400">Connect</span>
                </span>
                <span className="block text-[10px] text-slate-400 font-semibold tracking-wider uppercase">
                  Modern Railway Operations Platform
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              RailConnect transforms railway journeys across India with sub-second search, 
              interactive coach schematic seat hold, automated instant refunds, and intelligent AI travel assistance.
            </p>

            <div className="pt-2 flex items-center gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1.5 bg-slate-800/80 border border-slate-700/60 px-3 py-1.5 rounded-lg text-[11px] font-medium text-slate-300">
                <Award className="w-3.5 h-3.5 text-blue-400" /> Authorized IRCTC Partner #RC-8921-IN
              </span>
            </div>
          </div>

          {/* Column 2: Quick Booking */}
          <div className="space-y-3">
            <h5 className="text-xs font-bold text-white uppercase tracking-wider">Book & Track</h5>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => navigateTo('HOME')}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Book Train Tickets
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('PNR_STATUS')}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Live PNR Status
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('HOME')}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Vande Bharat Express
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('MY_TRIPS')}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  My Trips & Boarding Pass
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('AI_COPILOT')}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer flex items-center gap-1"
                >
                  <span>AI Travel Copilot</span>
                  <Sparkles className="w-3 h-3 text-amber-400" />
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Passenger Help */}
          <div className="space-y-3">
            <h5 className="text-xs font-bold text-white uppercase tracking-wider">Passenger Support</h5>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => navigateTo('HELP')}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Help Center & FAQs
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('HELP')}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Instant Refund Rules
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('HELP')}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Tatkal Timings & Quotas
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('HELP')}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Free Cancellation Protection
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('ACCOUNT')}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Saved Passengers & Profile
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: 24/7 Helpline */}
          <div className="space-y-3">
            <h5 className="text-xs font-bold text-white uppercase tracking-wider">24/7 Helpline</h5>
            <div className="space-y-2.5 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span>139 (Indian Railways)</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>+91 1800-111-139 (Toll-Free)</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>support@railconnect.in</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>Rail Bhawan, New Delhi 110001</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <p>© 2026 RailConnect Operations Private Limited. All rights reserved.</p>
          <div className="flex items-center gap-4 flex-wrap">
            <span className="hover:text-slate-300 transition-colors">Privacy Policy</span>
            <span>•</span>
            <span className="hover:text-slate-300 transition-colors">Terms of Service</span>
            <span>•</span>
            <span className="hover:text-slate-300 transition-colors">IRCTC Code of Conduct</span>
            <span>•</span>
            <span className="hover:text-slate-300 transition-colors">Security Certifications</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
