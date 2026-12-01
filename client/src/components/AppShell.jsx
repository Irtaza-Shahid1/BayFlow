import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, ChevronRight, LogOut, Menu, RefreshCw, Sparkles, WifiOff } from 'lucide-react';
import { cx } from './StudioUI.jsx';
import { NAV } from '../shared.js';
import { useData } from '../context/StudioContext.jsx';
import { BayModal, BookingModal, CustomerModal, ServiceModal, VehicleModal } from './Forms.jsx';
import { Overview } from '../pages/Overview.jsx';
import { Bookings } from '../pages/Bookings.jsx';
import { Workshop } from '../pages/Workshop.jsx';
import { Customers } from '../pages/Customers.jsx';
import { Services } from '../pages/Services.jsx';
import { Billing } from '../pages/Billing.jsx';
import { Reports } from '../pages/Reports.jsx';
// App Shell
export function AppShell() {
  const { token, setToken, user, notify, connection, reload } = useData();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [modal, setModal] = useState(null);
  const [bookingDefaults, setBookingDefaults] = useState({});
  const navigationRef = useRef(null);
  const mainRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const current = NAV.find(([n]) => location.pathname === `/${n.toLowerCase()}`)?.[0] || 'Overview';
  useEffect(() => {
    // Main content and the sidebar each have their own scroll area.
    setMobileMenu(false);
    mainRef.current?.scrollTo({ top: 0, behavior: 'auto' });

    // If the sidebar is short, keep the selected item visible.
    const nav = navigationRef.current;
    const selected = nav?.querySelector('.nav-link.active');

    if (nav && selected) {
      const navRect = nav.getBoundingClientRect();
      const itemRect = selected.getBoundingClientRect();

      if (itemRect.top < navRect.top) {
        nav.scrollTop -= navRect.top - itemRect.top + 8;
      }

      if (itemRect.bottom > navRect.bottom) {
        nav.scrollTop += itemRect.bottom - navRect.bottom + 8;
      }
    }
  }, [location.pathname]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setMobileMenu(false);
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  useEffect(() => {
    document.body.classList.toggle('drawer-open', mobileMenu);
    return () => document.body.classList.remove('drawer-open');
  }, [mobileMenu]);
  function openBooking(defaults = {}) {
    setBookingDefaults(defaults);
    setModal('book');
  }
  function closeModal() {
    setModal(null);
    setBookingDefaults({});
  }
  const routes = {
    Overview: <Overview onBook={() => openBooking()} />,
    Bookings: <Bookings onBook={() => openBooking()} />,
    Workshop: <Workshop onBay={() => setModal('bay')} onBook={openBooking} />,
    Customers: <Customers onCustomer={() => setModal('customer')} onVehicle={() => setModal('vehicle')} />,
    Services: <Services onService={() => setModal('service')} onBook={openBooking} />,
    Billing: <Billing />,
    Reports: <Reports />
  };
  return <div className="shell">
    <aside id="studio-sidebar" className={cx('sidebar', mobileMenu && 'sidebar-open')}>
      <div className="brand">
        <div className="brand-mark">
          <span className="mark-stripe" />
        </div>
        <div className="brand-text">
          <strong>BAYFLOW<span className="brand-dot">.</span>
          </strong>
          <small>STUDIO MANAGEMENT</small>
        </div>
      </div>
      <div className="side-section-title">WORKSPACE</div>
      <nav ref={navigationRef} className="side-nav" aria-label="Main navigation">
        {NAV.map(([name, Icon]) => <button key={name} className={cx('nav-link', current === name && 'active')} title={name} aria-current={current === name ? 'page' : undefined} onClick={() => {
          const target = name === 'Overview' ? '/' : `/${name.toLowerCase()}`;
          if (location.pathname === target) {
            mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
          }
          navigate(target);
          setMobileMenu(false);
        }}>
          <Icon size={19} strokeWidth={1.8} />
          <span>
            {name}
          </span>
          {current === name && <span className="nav-current" />}
        </button>)}
      </nav>
      <div className="side-bottom">
        <div className="side-feature">
          <div className="side-feature-icon">
            <Sparkles size={18} />
          </div>
          <strong>Built for the details.</strong>
          <p>Bookings, service progress and payments in one workspace.</p>
          <button type="button" className="side-feature-link" onClick={() => navigate('/bookings')}>
            OPEN BOOKINGS <ArrowUpRight size={13} />
          </button>
        </div>
        <button className="side-logout" onClick={() => {
          localStorage.removeItem('bayflow_token');
          setToken('');
          notify('Signed out');
        }}>
          <LogOut size={17} /> Sign out</button>
      </div>
    </aside>
    {mobileMenu && <button
      type="button"
      className="mobile-overlay"
      onClick={() => setMobileMenu(false)}
      aria-label="Close navigation"
    />}
    <div ref={mainRef} className="main-area" id="workspace-scroll">
      <div className="topbar">
        <div className="topbar-left">
          <button className="icon-btn mobile-menu" onClick={() => setMobileMenu(!mobileMenu)} aria-label={mobileMenu ? "Close navigation" : "Open navigation"} aria-controls="studio-sidebar" aria-expanded={mobileMenu}>
            <Menu size={21} />
          </button>
          <div className="breadcrumb">Workspace <ChevronRight size={14} /> <strong>
            {current}
          </strong>
          </div>
        </div>
        <div className="topbar-right">
          <span className={cx('online-chip', connection !== 'online' && 'connection-warning')}>
            <i />
            {connection === 'online' ? 'CONNECTED' : connection === 'loading' ? 'SYNCING' : 'CONNECTION LOST'}
          </span>
          <button type="button" className="icon-btn sync-btn" onClick={reload} title="Refresh studio data" aria-label="Refresh studio data">
            <RefreshCw size={17} />
          </button>
          <div className="avatar">
            {(user?.email || 'BF').slice(0, 2).toUpperCase()}
          </div>
        </div>
      </div>
      <main id="main-content" className="content" key={current}>
        <ConnectionBanner />
        {routes[current] || routes.Overview}
      </main>
      <footer className="footer">
        <span>© 2026 BAYFLOW — THE DETAILS MATTER.</span>
        <span>BUILT FOR THE DAILY WORK.</span>
      </footer>
    </div>
    {modal === 'book' && <BookingModal onClose={closeModal} defaults={bookingDefaults} />}
    {modal === 'customer' && <CustomerModal onClose={closeModal} />}
    {modal === 'vehicle' && <VehicleModal onClose={closeModal} />}
    {modal === 'service' && <ServiceModal onClose={closeModal} />}
    {modal === 'bay' && <BayModal onClose={closeModal} />}
  </div>;
}
// Connection Banner
export function ConnectionBanner() {
  const { connection, loadError, reload, loading } = useData();
  if (connection !== 'offline')
    return null;
  return <div className="connection-banner" role="alert">
    <WifiOff size={22} />
    <div>
      <strong>We couldn't reach the studio database.</strong>
      <p>{loadError || 'Check that the API and MongoDB are running.'} Your last available records are shown below.</p>
    </div>
    <button className="btn btn-outline btn-small" onClick={reload} disabled={loading}>
      <RefreshCw size={15} /> Try again</button>
  </div>;
}
