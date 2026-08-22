import React from 'react';
import { Star, Quote, CheckCircle2, User } from 'lucide-react';

export const PassengerTestimonials = () => {
  const testimonials = [
    {
      name: 'Aditya Mehta',
      role: 'Chief Technology Consultant, Mumbai',
      route: 'Ahmedabad ➔ Mumbai (Vande Bharat)',
      rating: 5,
      comment:
        'The 10-minute seat hold lock is a game-changer. I secured Lower Window seats on Vande Bharat during Friday peak rush without losing them during OTP verification. Sub-second speed!'
    },
    {
      name: 'Dr. Priya Srinivasan',
      role: 'Professor, New Delhi',
      route: 'Delhi ➔ Mumbai (Tejas Rajdhani)',
      rating: 5,
      comment:
        'The AI Copilot predicted my WL 14 ticket would get confirmed with 92% confidence, and it was spot-on at chart prep! The instant UPI refund on my return trip arrived in just 8 minutes.'
    },
    {
      name: 'Karan & Neha Patel',
      role: 'Family Travelers, Surat',
      route: 'Surat ➔ Vadodara',
      rating: 5,
      comment:
        'Interactive SVG coach map allowed us to pick 4 seats together in Coach B2. Best railway UI in India—clean, transparent, and completely free of confusing hidden fees.'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/70 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 text-xs font-bold shadow-2xs">
          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          <span>Verified Traveler Experiences</span>
        </div>

        <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Loved by Over 1,200,000+ Passengers
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          Read why travelers across India choose RailConnect for every business, family, and leisure journey.
        </p>
      </div>

      {/* Testimonials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {testimonials.map((t, idx) => (
          <div
            key={idx}
            className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4 relative"
          >
            <div className="space-y-3">
              {/* Star Rating */}
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(t.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>

              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
                "{t.comment}"
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-bold flex items-center justify-center text-xs">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">{t.name}</h4>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 block">{t.role}</span>
                </div>
              </div>

              <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/70 px-2 py-0.5 rounded font-bold">
                {t.route}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
