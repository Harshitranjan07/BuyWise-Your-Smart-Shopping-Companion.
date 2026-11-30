import { Link } from 'react-router-dom';
import { BuyWiseLogo } from '../ui/BuyWiseLogo';

export function Footer() {
  return (
    <footer className="border-t border-surface-border bg-surface-bg mt-16">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4">
          <div className="space-y-2">
            <Link to="/" aria-label="BuyWise Home" className="inline-flex items-center">
              <BuyWiseLogo size="sm" />
            </Link>
            <p className="text-xs text-ink-muted leading-relaxed">
              Shop Smart. Compare More. Save Better.
            </p>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-2.5">
              Browse
            </h3>
            <ul className="space-y-1.5 text-xs text-ink-muted">
              <li><Link to="/deals" className="hover:text-ink-primary">Explore Deals</Link></li>
              <li><Link to="/categories" className="hover:text-ink-primary">Categories</Link></li>
              <li><Link to="/compare" className="hover:text-ink-primary">Compare</Link></li>
              <li><Link to="/tracker" className="hover:text-ink-primary">Price Tracker</Link></li>
              <li><Link to="/assistant" className="hover:text-ink-primary">BuyWise AI</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-2.5">
              Retailers
            </h3>
            <ul className="space-y-1.5 text-xs text-ink-muted">
              <li>Amazon India</li>
              <li>Flipkart</li>
              <li>Myntra</li>
              <li>Croma</li>
              <li>Reliance Digital</li>
              <li>Tata CLiQ</li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-2.5">
              Info
            </h3>
            <ul className="space-y-1.5 text-xs text-ink-muted">
              <li><Link to="/about" className="hover:text-ink-primary">About &amp; Status</Link></li>
              <li><Link to="/privacy" className="hover:text-ink-primary">Privacy</Link></li>
              <li><Link to="/terms" className="hover:text-ink-primary">Terms</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-t border-surface-border pt-5 text-[11px] text-ink-muted">
          <p>© {new Date().getFullYear()} BuyWise</p>
          <p>Demo catalog prices are labeled; store links open official retailer search pages.</p>
        </div>
      </div>
    </footer>
  );
}
