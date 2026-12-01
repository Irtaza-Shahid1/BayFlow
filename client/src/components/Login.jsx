import React, { useState } from 'react';
import { AlertCircle, ArrowRight, LoaderCircle, ShieldCheck } from 'lucide-react';
import { Field } from './StudioUI.jsx';
import { PHOTO } from '../shared.js';
import { Photo } from './Photo.jsx';
// Login
export function Login({ onLogin, busy, error }) {
  const [email, setEmail] = useState('admin@bayflow.local'), [password, setPassword] = useState('');
  return <div className="login-screen">
    <div className="login-visual">
      <Photo src={PHOTO.hero} alt="Authentic premium automotive studio photograph" />
      <div className="login-visual-shade" />
      <div className="login-brand">
        <div className="brand-mark">
          <span className="mark-stripe" />
        </div>
        <strong>BAYFLOW.</strong>
      </div>
      <div className="login-copy">
        <span>PRECISION IN EVERY DETAIL</span>
        <h1>Run the studio.<br />
          <em>Own the experience.</em>
        </h1>
        <p>One clear place for customers, workshop bookings and invoices.</p>
      </div>
      <div className="login-visual-foot">BUILT TO MOVE DIFFERENTLY. / EST. 2026</div>
    </div>
    <div className="login-panel">
      <div className="login-panel-inner">
        <p className="eyebrow">
          <span className="accent-line" /> STUDIO CONTROL PANEL</p>
        <h2>Welcome <em>back.</em>
        </h2>
        <p>Sign in to manage your workshop experience.</p>
        <form onSubmit={e => {
          e.preventDefault();
          onLogin(email, password);
        }} className="login-form">
          <Field label="Email address">
            <input type="email" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} />
          </Field>
          <Field label="Password">
            <input type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Your configured password" />
          </Field>
          {error && <div className="form-error">
            <AlertCircle size={17} />
            {error}
          </div>}
          <button type="submit" className="btn btn-dark login-submit" disabled={busy}>{busy ? <LoaderCircle className="spin" size={19} /> : <ArrowRight size={19} />} Sign in to BayFlow</button>
        </form>
        <div className="login-hint">
          <ShieldCheck size={17} /> Private staff workspace. No customer-facing payments.</div>
      </div>
      <div className="login-credit">A FULL-STACK PROJECT BY IRTAZA & HASHIR · 2026</div>
    </div>
  </div>;
}
