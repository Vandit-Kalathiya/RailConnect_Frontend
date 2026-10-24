import { Link } from 'react-router-dom';
import { TrainFront, ArrowLeft, Ticket, Shield, MapPin } from 'lucide-react';
import { VIEW_TO_PATH } from "../../../context/navigation.js";
import { ThemeToggle } from '../../../components/ui/ThemeToggle.jsx';

const HIGHLIGHTS = [
  { icon: Ticket, text: 'Your bookings in one place' },
  { icon: MapPin, text: 'Journey and PNR status at a glance' },
  { icon: Shield, text: 'Account and device security controls' }
];

/**
 * Shared shell for every authentication screen.
 *
 * Uses semantic theme tokens throughout, so the flow renders correctly in both
 * light and dark. (It previously hardcoded `className="dark"`, which forced all
 * seven auth pages to stay dark regardless of the user's choice.)
 */
export function AuthLayout({
  children,
  title,
  subtitle,
  badgeText = 'Your RailConnect account',
  backView = 'HOME',
  cardMaxWidth = 'max-w-md'
}) {
  return (
    <div className="min-h-dvh bg-[var(--background)] text-[var(--foreground)] flex flex-col">
      <header className="rc-page-shell py-6 flex justify-between items-center">
        <Link
          to={VIEW_TO_PATH[backView] || '/'}
          className="inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
        >
          <ArrowLeft size={17} /> Back to RailConnect
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <TrainFront size={25} className="text-[var(--primary)]" />
        </div>
      </header>

      <main className="rc-page-shell flex-1 grid lg:grid-cols-2 gap-12 items-center py-8 sm:py-12">
        {/* Editorial column — hidden on small screens where the form is the point. */}
        <section className="hidden lg:block max-w-lg">
          <p className="rc-eyebrow mb-6">YOUR NEXT CHAPTER, BY RAIL</p>
          <h2 className="text-5xl font-serif font-semibold tracking-tight leading-tight">
            Every journey.<br />
            <span className="text-[var(--primary)] italic">All together.</span>
          </h2>
          <p className="text-[var(--muted-foreground)] text-lg mt-5 leading-relaxed">
            Keep your plans close, your tickets ready, and your next destination in sight.
          </p>
          <div className="space-y-5 mt-10">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <p key={text} className="flex items-center gap-3 text-sm text-[var(--muted-foreground)]">
                <Icon size={19} className="text-[var(--primary)] shrink-0" />
                {text}
              </p>
            ))}
          </div>
        </section>

        {/* Auth card */}
        <section
          className={`w-full ${cardMaxWidth} mx-auto bg-[var(--card)] border border-[var(--border)] rounded-3xl p-6 sm:p-8 shadow-[var(--shadow-xl)] space-y-6`}
        >
          <header>
            <p className="text-xs font-semibold text-[var(--primary)] mb-3">{badgeText}</p>
            {title && (
              <h1 className="text-2xl font-serif font-semibold tracking-tight text-[var(--card-foreground)]">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-sm text-[var(--muted-foreground)] mt-2 leading-relaxed">{subtitle}</p>
            )}
          </header>
          {children}
        </section>
      </main>

      <footer className="rc-page-shell py-6 text-xs text-[var(--muted-foreground)]">
        RailConnect · A simpler way to be on your way.
      </footer>
    </div>
  );
}

export default AuthLayout;
