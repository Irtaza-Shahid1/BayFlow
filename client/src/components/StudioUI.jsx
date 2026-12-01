import React, { useEffect, useId, useRef } from 'react';
import { CarFront, X, LoaderCircle, Check } from 'lucide-react';
// Small, reusable interface library for the BayFlow screens.
// Responsive sizing and colors live in styles.css.
export const cx = (...classes) => classes.filter(Boolean).join(' ');
export function Pill({ status }) {
  const key = String(status).toLowerCase().replace(/\s+/g, '-');
  return <span className={`status status-${key}`}>
    <i />
    {status}
  </span>;
}
export function Empty({ title = 'Nothing here yet', detail = 'Try adding your first record.', icon: Icon = CarFront }) {
  return <div className="empty">
    <Icon size={32} />
    <h3>
      {title}
    </h3>
    <p>
      {detail}
    </p>
  </div>;
}
export function Modal({ title, subtitle, onClose, children, wide = false }) {
  const dialogRef = useRef(null);
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.querySelector('input, select, button')?.focus();
    function onKeyDown(event) {
      if (event.key === 'Escape')
        onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, []);
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <section ref={dialogRef} className={cx('modal', wide && 'modal-wide')} role="dialog" aria-modal="true" aria-label={title}>
      <header className="modal-head">
        <div>
          <small className="eyebrow">BAYFLOW / WORKSPACE</small>
          <h2>
            {title}
          </h2>
          <p>
            {subtitle}
          </p>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>
      </header>
      {children}
    </section>
  </div>;
}
export function Field({ label, children }) {
  const labelId = useId();
  const isControl = React.isValidElement(children) &&
    ['input', 'select', 'textarea'].includes(children.type);
  const control = isControl
    ? React.cloneElement(children, { 'aria-labelledby': labelId })
    : <div role="group" aria-labelledby={labelId}>{children}</div>;
  return <div className="field">
    <span id={labelId}>{label}</span>
    {control}
  </div>;
}
export function FormActions({ busy, disabled = false, onClose, label = 'Save changes' }) {
  return <div className="form-actions">
    <button type="button" className="btn btn-quiet" onClick={onClose}>Cancel</button>
    <button className="btn btn-accent" type="submit" disabled={busy || disabled}>
      {busy ? <LoaderCircle className="spin" size={17} /> : <Check size={17} />}
      {label}
    </button>
  </div>;
}
export function Metric({ icon: Icon, label, value, note, theme }) {
  return <div className={cx('metric', theme && 'metric-feature')}>
    <div className="metric-top">
      <span>
        {label}
      </span>
      <div className="metric-icon">
        <Icon size={19} />
      </div>
    </div>
    <strong>
      {value}
    </strong>
    <small>
      {note}
    </small>
  </div>;
}
