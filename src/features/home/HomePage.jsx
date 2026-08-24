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
import { ForYouPanel } from '../../components/engagement/ForYouPanel.jsx';
import { useUI } from '../../context/UIContext.jsx';
import { Sparkles, ArrowRight, Bot } from 'lucide-react';

export const HomePage = () => {
  const { navigateTo } = useUI();

  return (
    <div className="space-y-16 sm:space-y-24 pb-20 overflow-x-hidden relative">
      {/* Background Ambient Glow Orbs for Premium Dark Mode Atmosphere */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] pointer-events-none overflow-hidden -z-10">
        <div className="absolute -top-32 left-1/4 w-96 h-96 bg-blue-500/10 dark:bg-blue-600/15 rounded-full blur-3xl" />
        <div className="absolute -top-20 right-1/4 w-96 h-96 bg-indigo-500/10 dark:bg-indigo-500/15 rounded-full blur-3xl" />
      </div>

      {/* 1. Hero Section with Search and Live Stats */}
      <section className="relative pt-6 sm:pt-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <button
            onClick={() => navigateTo('AI_COPILOT')}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50/90 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800/80 text-blue-700 dark:text-blue-300 text-xs font-bold shadow-2xs hover:bg-blue-100 dark:hover:bg-blue-900/60 hover:border-blue-300 dark:hover:border-blue-700 transition-all cursor-pointer group backdrop-blur-xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
            <span>Introducing RailConnect Next-Gen Travel Engine & AI Workspace</span>
            <ArrowRight className="w-3 h-3 text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform" />
          </button>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.12]">
            Discover, Book & Track Trains with{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 dark:from-blue-400 dark:via-indigo-300 dark:to-cyan-400">
              Unrivaled Speed
            </span>
          </h1>

          <p className="text-xs sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal">
            Experience lightning-fast Vande Bharat bookings, 10-minute authoritative seat hold locks, 
            instant UPI refunds in &lt;15 minutes, and 96.4% ML waitlist confirmation forecasting.
          </p>
        </div>

        {/* Hero Interactive Search Form */}
        <HeroSearch />

        {/* Hero Live Performance Stats Ticker */}
        <HeroLiveStatsTicker />
      </section>

      {/* Proactive "For You" Recommendations Shelf (Section 8.4) */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <ForYouPanel />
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
