import React from 'react';
import { HeroSearch } from './HeroSearch.jsx';
import { PopularRoutes } from './PopularRoutes.jsx';
import { HeroLiveStatsTicker } from './components/HeroLiveStatsTicker.jsx';
import { SystemCapabilityTabs } from './components/SystemCapabilityTabs.jsx';
import { HowItWorksSection } from './components/HowItWorksSection.jsx';
import { SystemMetricsBenchmark } from './components/SystemMetricsBenchmark.jsx';
import { AICopilotBanner } from './components/AICopilotBanner.jsx';
import { TrustCertificationsSection } from './components/TrustCertificationsSection.jsx';
import { PassengerTestimonials } from './components/PassengerTestimonials.jsx';
import { HomeFAQSection } from './components/HomeFAQSection.jsx';
import { useUI } from '../../context/UIContext.jsx';
import { Sparkles, ArrowRight, Bot } from 'lucide-react';

export const HomePage = () => {
  const { navigateTo } = useUI();

  return (
    <div className="space-y-16 sm:space-y-24 pb-20 overflow-x-hidden">
      {/* 1. Hero Section with Search and Live Stats */}
      <section className="relative pt-6 sm:pt-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <button
            onClick={() => navigateTo('AI_COPILOT')}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold shadow-2xs hover:bg-blue-100 hover:border-blue-300 transition-all cursor-pointer group"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
            <span>Introducing RailConnect Next-Gen Travel Engine & AI Workspace</span>
            <ArrowRight className="w-3 h-3 text-blue-600 group-hover:translate-x-1 transition-transform" />
          </button>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
            Discover, Book & Track Trains with{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600">
              Unrivaled Speed
            </span>
          </h1>

          <p className="text-xs sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Experience lightning-fast Vande Bharat bookings, 10-minute authoritative seat hold locks, 
            instant UPI refunds in &lt;15 minutes, and 96.4% ML waitlist confirmation forecasting.
          </p>
        </div>

        {/* Hero Interactive Search Form */}
        <HeroSearch />

        {/* Hero Live Performance Stats Ticker */}
        <HeroLiveStatsTicker />
      </section>

      {/* 2. Popular Corridors & Vande Bharat Routes */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <PopularRoutes />
      </section>

      {/* 3. Interactive Platform Capability Explorer (Deep Dive Tabs) */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <SystemCapabilityTabs />
      </section>

      {/* 4. How RailConnect Works (4-Step Visual Journey) */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <HowItWorksSection />
      </section>

      {/* 5. Performance & Efficiency Benchmarks */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <SystemMetricsBenchmark />
      </section>

      {/* 6. Dedicated AI Copilot Workspace Launcher */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <AICopilotBanner />
      </section>

      {/* 7. Enterprise Security & Trust Authorizations */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <TrustCertificationsSection />
      </section>

      {/* 8. Passenger Testimonials & Social Proof */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <PassengerTestimonials />
      </section>

      {/* 9. Frequently Asked Questions Accordion */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <HomeFAQSection />
      </section>
    </div>
  );
};
