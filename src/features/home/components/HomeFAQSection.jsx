import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent
} from '../../../components/ui/Accordion.jsx';
import { Reveal, Stagger, StaggerItem, MotionCard } from '../../../components/ui/Motion.jsx';

const faqs = [
  {
    id: 'faq-1',
    question: 'How do I book a railway journey on RailConnect?',
    answer:
      'Choose your departure station, destination, and travel date in the search panel. Compare the available trains, quotas, and fare classes, provide passenger details, and review your fare before completing your reload-safe payment.'
  },
  {
    id: 'faq-2',
    question: 'Where can I access my tickets and confirmed PNR status?',
    answer:
      'Open "My trips" in the navigation bar or top menu to view your active bookings, past tickets, and real-time PNR tracking. You can also print or export tickets at any time.'
  },
  {
    id: 'faq-3',
    question: 'Can I choose a specific coach or berth preference?',
    answer:
      'You can submit berth preferences (Lower, Middle, Upper, Side Lower) and senior citizen / accessibility requirements during passenger entry. Final allocation is confirmed by the railway PRS engine based on real-time availability.'
  },
  {
    id: 'faq-4',
    question: 'How does cancellation and refund tracking work?',
    answer:
      'Cancellations apply to the entire booking according to Indian Railways PRS rules. Once cancelled, you can track the exact refund status (Initiated, Processed, Settled) in the Refund Tracker without fabricated guarantees.'
  }
];

export function HomeFAQSection() {
  return (
    <section className="grid lg:grid-cols-[1fr_1.5fr] gap-8 py-8" aria-labelledby="faq-title">
      <Reveal className="space-y-2">
        <p className="rc-eyebrow">GOOD TO KNOW</p>
        <h2 id="faq-title" className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-foreground">
          Clear answers for your journey.
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Everything you need to know from initial ticket search to departure and refunds.
        </p>
      </Reveal>

      <div>
        <Accordion type="single" collapsible defaultValue="faq-1" className="w-full">
          <Stagger stagger={0.04} className="w-full">
            {faqs.map(({ id, question, answer }) => (
              <StaggerItem key={id}>
                <MotionCard as="div" interactive={false} className="rounded-xl">
                  <AccordionItem value={id}>
                    <AccordionTrigger className="text-sm font-semibold text-foreground hover:no-underline">
                      {question}
                    </AccordionTrigger>
                    <AccordionContent className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                      {answer}
                    </AccordionContent>
                  </AccordionItem>
                </MotionCard>
              </StaggerItem>
            ))}
          </Stagger>
        </Accordion>
      </div>
    </section>
  );
}

export default HomeFAQSection;
