import { Link } from 'react-router-dom';
import { TrainFront, Shield, ArrowUpRight } from 'lucide-react';

export function Footer() {
  return (
    <footer className="print:hidden border-t border-border bg-card text-card-foreground mt-auto transition-colors">
      <div className="rc-page-shell py-10 flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">
        <div className="space-y-2 max-w-sm">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-bold text-base tracking-tight text-foreground group"
          >
            <span className="bg-primary text-primary-foreground rounded-lg p-1.5 shadow-2xs">
              <TrainFront className="w-4 h-4" />
            </span>
            <span>RailConnect<span className="text-primary">.</span></span>
          </Link>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Indian Railways booking, live platform status, and seat allocation intelligence. Clarity in motion.
          </p>
          <div className="flex items-center gap-2 pt-1 text-[11px] text-muted-foreground font-mono">
            <Shield className="w-3.5 h-3.5 text-primary" />
            <span>Official IRCTC PRS Contract Aligned</span>
          </div>
        </div>

        <nav aria-label="Footer navigation" className="grid grid-cols-2 sm:flex sm:flex-wrap gap-x-8 gap-y-3 text-xs font-semibold text-muted-foreground">
          <Link to="/trips" className="hover:text-foreground transition-colors">
            My journeys
          </Link>
          <Link to="/pnr-status" className="hover:text-foreground transition-colors">
            PNR status
          </Link>
          <Link to="/help" className="hover:text-foreground transition-colors">
            Help & refunds
          </Link>
          <Link to="/account" className="hover:text-foreground transition-colors">
            Account security
          </Link>
          <Link to="/ai-support" className="hover:text-foreground transition-colors flex items-center gap-1">
            <span>Travel Copilot</span>
            <ArrowUpRight className="w-3 h-3 text-primary" />
          </Link>
        </nav>
      </div>

      <div className="border-t border-border/60 py-4 bg-muted/20">
        <div className="rc-page-shell flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <span>&copy; {new Date().getFullYear()} RailConnect. All rights reserved.</span>
          <span>Verified Local PRS Engine v2.4</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
