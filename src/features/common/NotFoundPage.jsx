
import { useNavigate } from 'react-router-dom';
import { FileQuestion, Home, Search, HelpCircle, ArrowLeft, Ticket, Bot } from 'lucide-react';
import { PageTransition, Reveal, Stagger, StaggerItem, MotionCard } from '../../components/ui/Motion.jsx';

export const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <PageTransition className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full space-y-6">
        {/* Animated Visual Badge */}
        <Reveal effect="scale" className="relative mx-auto w-24 h-24 rounded-3xl bg-gradient-to-tr from-blue-600/20 via-indigo-600/20 to-sky-500/20 border border-blue-500/30 flex items-center justify-center shadow-xl shadow-blue-500/10">
          <FileQuestion className="w-12 h-12 text-blue-600 dark:text-blue-400" />
          <span className="absolute -top-2 -right-2 px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-xs font-black shadow-md">
            404
          </span>
        </Reveal>

        <Reveal className="space-y-2">
          <h1 className="text-3xl font-serif font-bold tracking-tight text-slate-900 dark:text-white">
            Page Not Found
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            The page you are looking for does not exist, has been removed, or is temporarily unavailable.
          </p>
        </Reveal>

        {/* Quick Navigation Action Buttons */}
        <Reveal className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back</span>
          </button>

          <button
            onClick={() => navigate('/')}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-blue-600/25 transition-all cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Return to Home</span>
          </button>
        </Reveal>

        {/* Popular Quick Links */}
        <Reveal className="pt-6 border-t border-[var(--border)]">
          <p className="text-xs font-semibold text-[var(--muted-foreground)] mb-3">
            Popular Destinations
          </p>
          <Stagger stagger={0.04} className="flex flex-wrap items-center justify-center gap-2">
            <StaggerItem>
            <MotionCard as="button" onClick={() => navigate('/search')} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-sunken)] border border-[var(--border)] text-xs text-[var(--muted-foreground)] hover:text-[var(--primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer">
              <Search className="w-3.5 h-3.5" />
              <span>Search Trains</span>
            </MotionCard>
            </StaggerItem>
            <StaggerItem>
            <MotionCard as="button" onClick={() => navigate('/ai-support')} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-sunken)] border border-[var(--border)] text-xs text-[var(--muted-foreground)] hover:text-[var(--primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer">
              <Bot className="w-3.5 h-3.5" />
              <span>AI Support</span>
            </MotionCard>
            </StaggerItem>
            <StaggerItem>
            <MotionCard as="button" onClick={() => navigate('/trips')} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-sunken)] border border-[var(--border)] text-xs text-[var(--muted-foreground)] hover:text-[var(--primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer">
              <Ticket className="w-3.5 h-3.5" />
              <span>My Trips</span>
            </MotionCard>
            </StaggerItem>
            <StaggerItem>
            <MotionCard as="button" onClick={() => navigate('/help')} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-sunken)] border border-[var(--border)] text-xs text-[var(--muted-foreground)] hover:text-[var(--primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Help Center</span>
            </MotionCard>
            </StaggerItem>
          </Stagger>
        </Reveal>
      </div>
    </PageTransition>
  );
};

export default NotFoundPage;
