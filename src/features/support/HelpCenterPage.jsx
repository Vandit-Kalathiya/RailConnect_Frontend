import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, MapPin, Bot, ArrowUpRight, HelpCircle } from 'lucide-react';
import { Input } from '../../components/ui/Input.jsx';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent
} from '../../components/ui/Accordion.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { PageTransition, Stagger, StaggerItem, MotionCard } from '../../components/ui/Motion.jsx';
import { EmptyState, Skeleton, SkeletonText } from '../../components/ui/SkeletonLoader.jsx';

const supportShortcuts = [
  {
    to: '/trips',
    icon: Ticket,
    title: 'Tickets & refunds',
    desc: 'View active reservations and track refund status'
  },
  {
    to: '/pnr-status',
    icon: MapPin,
    title: 'Check PNR status',
    desc: 'Live allocation, chart preparation & coach status'
  },
  {
    to: '/ai-support',
    icon: Bot,
    title: 'Ask Travel Copilot',
    desc: 'Get instant intelligent help regarding routes & fares'
  }
];

const guidanceArticles = [
  {
    id: 'art-1',
    category: 'BOOKINGS',
    question: 'How do I find and inspect my confirmed booking?',
    answer:
      'Sign in and navigate to "My trips" from the top navigation bar. You can instantly search all your bookings by 10-digit PNR, train number, or destination city. Selecting any booking opens the comprehensive journey ticket with printable reservation details.'
  },
  {
    id: 'art-2',
    category: 'REFUNDS',
    question: 'How do I cancel a ticket or track my refund?',
    answer:
      'Open the target booking in "My trips" and choose "Cancel booking". Review the cancellation charges and net refund amount before confirming. Once cancelled, RailConnect initiates the settlement with your payment gateway. You can track the live refund progress directly on the Refund Tracker.'
  },
  {
    id: 'art-3',
    category: 'PAYMENTS',
    question: 'What if my payment status is still PENDING or PROCESSING?',
    answer:
      'Under RailConnect strict payment invariants, a PENDING or UNKNOWN outcome is NEVER assumed to be successful. Keep the verification status page open while our service polls the payment provider webhook. If the outcome remains ambiguous, do not make a duplicate payment immediately; check your transaction ledger first.'
  },
  {
    id: 'art-4',
    category: 'BERTHS',
    question: 'Does selecting a berth preference guarantee my exact seat?',
    answer:
      'A preference (such as Lower Berth or Window Seat) guides the seat allocation engine, but it does not guarantee a specific coach or seat number. Your final seat assignment is confirmed upon reservation and finalized when the train chart is prepared.'
  },
  {
    id: 'art-5',
    category: 'HOLD',
    question: 'What happens when a 10-minute seat hold timer expires?',
    answer:
      'When the hold timer reaches zero, held inventory is automatically released back to the general PRS pool to ensure fairness for all travelers. You can easily restart your search to check current availability and re-reserve your seats.'
  },
  {
    id: 'art-6',
    category: 'AI',
    question: 'Can the AI Travel Copilot confirm or modify my ticket directly?',
    answer:
      'The Travel Copilot provides route advice, fare estimates, and delay assessments. However, AI suggestions are strictly advisory and do not constitute confirmed reservations. All official booking confirmations and modifications occur through our verified PRS gateway.'
  }
];

export function HelpCenterPage() {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  // The knowledge base ships with the bundle today; this flag keeps the shape
  // of the loading state in place for when articles move behind an API.
  const [isLoading] = useState(false);

  const filtered = guidanceArticles.filter((item) => {
    const matchesSearch = `${item.question} ${item.answer} ${item.category}`
      .toLowerCase()
      .includes(query.toLowerCase());
    const matchesCategory =
      selectedCategory === 'ALL' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <PageTransition className="rc-page-shell max-w-5xl py-10 sm:py-16 space-y-10">
      {/* Header */}
      <header className="max-w-2xl space-y-2">
        <p className="rc-eyebrow">SUPPORT & GUIDANCE</p>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-foreground">
          Let's get you on your way.
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          Find your booking, understand payment and refund rules, or get instant help with your journey.
        </p>
      </header>

      {/* Support Quick Action Cards */}
      <section aria-label="Support shortcuts" className="grid sm:grid-cols-3 gap-4">
        <Stagger stagger={0.04} className="grid sm:grid-cols-3 gap-4 sm:col-span-3">
          {supportShortcuts.map(({ to, icon: Icon, title, desc }) => (
            <StaggerItem key={to} className="h-full">
            <Link to={to} className="group block h-full">
              <MotionCard as="div" interactive={false} lift={false} className="h-full">
                <Card className="h-full hover:border-primary transition-all p-5 shadow-xs">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/70 text-primary border border-teal-200 dark:border-teal-800 shrink-0 group-hover:scale-105 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                          {title}
                        </h3>
                        <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                        {desc}
                      </p>
                    </div>
                  </div>
                </Card>
              </MotionCard>
            </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Search & Category Filter */}
      <section aria-label="Help articles" className="max-w-3xl space-y-6">
        <div className="space-y-3">
          <Input
            label="Search Knowledge Base"
            type="search"
            placeholder="Search payments, cancellation, hold timer, berth preferences..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          {/* Quick filter pills */}
          <div className="flex gap-2 flex-wrap">
            {['ALL', 'BOOKINGS', 'REFUNDS', 'PAYMENTS', 'BERTHS', 'AI'].map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className="rc-date-chip"
              >
                {cat === 'ALL' ? 'All Guidance' : cat}
              </button>
            ))}
          </div>

          <p role="status" className="text-xs text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? 'verified article' : 'verified articles'} found
          </p>
        </div>

        {/* Accordion FAQ Guidance */}
        {isLoading ? (
          <div role="status" aria-label="Loading help articles" className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="border-b border-border/80 py-4 space-y-3">
                <Skeleton rounded="rounded-md" className="h-4 w-3/4" />
                <SkeletonText lines={2} />
              </div>
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <Accordion type="single" collapsible defaultValue="art-1" className="w-full">
            <Stagger stagger={0.03} className="w-full">
              {filtered.map((item) => (
                <StaggerItem key={item.id}>
                  <MotionCard interactive={false} className="rounded-xl">
                    <AccordionItem value={item.id}>
                      <AccordionTrigger className="text-sm font-semibold text-foreground hover:no-underline">
                        {item.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  </MotionCard>
                </StaggerItem>
              ))}
            </Stagger>
          </Accordion>
        ) : (
          <EmptyState
            icon={<HelpCircle className="w-8 h-8" />}
            title="No matching articles"
            description="Try searching with different keywords or ask our AI Travel Copilot for customized assistance."
            actionText="Clear filters"
            onAction={() => {
              setQuery('');
              setSelectedCategory('ALL');
            }}
          />
        )}
      </section>
    </PageTransition>
  );
}

export default HelpCenterPage;
