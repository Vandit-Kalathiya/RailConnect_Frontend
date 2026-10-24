import { Link, useSearchParams, Navigate } from 'react-router-dom';
import { ArrowUpRight, Ticket, MapPin, MessageCircle, TrainFront } from 'lucide-react';
import { HeroSearch } from './HeroSearch.jsx';
import { ForYouPanel } from '../../components/engagement/ForYouPanel.jsx';
import { HomeFAQSection } from './components/HomeFAQSection.jsx';
import { PageTransition, Reveal } from '../../components/ui/Motion.jsx';

const shortcuts = [
  { to: '/trips', icon: Ticket, title: 'Your journeys', text: 'Tickets, bookings and refunds in one place.' },
  { to: '/pnr-status', icon: MapPin, title: 'Track a booking', text: 'Check the latest status with your PNR.' },
  { to: '/help', icon: MessageCircle, title: 'A little help?', text: 'Find answers and your next step.' },
];

export function HomePage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  if (token) {
    return <Navigate to={`/verify-email?token=${encodeURIComponent(token)}`} replace />;
  }

  return <PageTransition className="rc-home pb-16">
    <section className="rc-home-hero">
      <div className="rc-page-shell relative grid gap-10 lg:grid-cols-[1fr_1.12fr] items-center py-10 sm:py-16 lg:py-15">
        <Reveal className="space-y-6">
          <p className="rc-eyebrow"><span className="inline-block w-7 h-px bg-current" /> EVERY JOURNEY STARTS HERE</p>
          <h1 className="text-4xl sm:text-6xl xl:text-7xl font-serif font-medium sm:font-semibold tracking-[-0.035em] leading-[1.08] max-w-xl">Less planning.<br /><span className="text-teal-700 dark:text-teal-300 italic">More going.</span></h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-md">Find your train, choose your seat preferences, and keep your journey in view. One simple place to get moving.</p>
          <div className="rc-route-art hidden sm:flex" aria-hidden="true"><span className="rc-route-dot" /><span className="rc-route-line" /><TrainFront size={28} /><span className="rc-route-line" /><span className="rc-route-dot" /></div>
          <div className="hidden sm:flex gap-6 text-sm text-slate-600 dark:text-slate-300"><span>01 &nbsp; Find a train</span><span>02 &nbsp; Make it yours</span><span>03 &nbsp; You're on your way</span></div>
        </Reveal>
        <Reveal effect="scale" delay={0.08}><HeroSearch /></Reveal>
      </div>
    </section>
    <div className="rc-page-shell space-y-12 pt-8 sm:pt-12">
      <section aria-label="Journey shortcuts" className="grid gap-4 md:grid-cols-3">
        {shortcuts.map(({ to, icon: Icon, title, text }) => <Reveal key={to} as="div" className="flex"><Link to={to} className="rc-shortcut group w-full"><span className="rc-shortcut-icon"><Icon size={22} /></span><div className="flex-1"><h2 className="font-semibold">{title}</h2><p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{text}</p></div><ArrowUpRight size={18} className="text-slate-400 group-hover:text-teal-600" /></Link></Reveal>)}
      </section>
      <ForYouPanel />
      <Reveal as="section" className="rc-assistant-banner flex flex-col sm:flex-row sm:items-center justify-between gap-6"><div><p className="rc-eyebrow mb-3">A HAND ALONG THE WAY</p><h2 className="text-2xl sm:text-3xl font-serif font-semibold tracking-tight">Not sure where to start?</h2><p className="text-slate-600 dark:text-slate-300 mt-2">Ask the travel assistant about routes, bookings, or your journey.</p></div><Link className="rc-link-button shrink-0" to="/ai-support">Ask the assistant <ArrowUpRight size={18} /></Link></Reveal>
      <HomeFAQSection />
    </div>
  </PageTransition>;
}
