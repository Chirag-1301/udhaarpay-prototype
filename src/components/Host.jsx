import React from 'react';
import { Icon } from './Frames.jsx';

// UdhaarPay is one section of the merchant's Razorpay app, not an app of its own.
// The Razorpay frame around it: a top bar, UdhaarPay's own section tabs, and Razorpay's bottom tabs.
// Razorpay's other tabs aren't part of this concept: tapping one says so.

export function HostTop({ p }) {
  return (
    <div className={'host-top ' + p}>
      <span className="host-brand">Razorpay</span>
      <span className="host-sep">›</span>
      <span className="host-mini">UdhaarPay</span>
    </div>
  );
}

export function SubTabs({ p, t, active, d }) {
  const tabs = [['today', p === 'ios' ? 'today' : 'home'], ['customers', 'customers'], ['plan', 'ai_plan'], ['settings', 'settings']];
  return (
    <div className={'sub-tabs ' + p} role="tablist" aria-label="UdhaarPay">
      {tabs.map(([id, label]) => (
        <button key={id} role="tab" aria-selected={active === id} className={active === id ? 'on' : ''} onClick={() => d({ type: 'shop', screen: id })}>{t(label)}</button>
      ))}
    </div>
  );
}

const HOST_TABS = [['host_home', 'home'], ['host_payments', 'card'], ['udhaar', 'book'], ['host_settle', 'bank'], ['host_more', 'grid']];

export function HostNav({ p, t, d }) {
  return (
    <nav className={(p === 'ios' ? 'i-tabs' : 'a-nav') + ' host-nav'} aria-label="Razorpay">
      {HOST_TABS.map(([id, icon]) => (
        <button key={id} className={id === 'udhaar' ? 'on' : ''} onClick={() => d(id === 'udhaar' ? { type: 'shop', screen: 'today' } : { type: 'note', key: 'host_note' })}>
          <span className="ic"><Icon name={icon} size={22} /></span>
          <span className="lbl">{id === 'udhaar' ? 'UdhaarPay' : t(id)}</span>
        </button>
      ))}
    </nav>
  );
}

const WEB_HOST = [['host_home', 'home'], ['host_txn', 'card'], ['host_links', 'link'], ['host_settle', 'bank']];

export function WebHostItems({ t, d }) {
  return WEB_HOST.map(([id, icon]) => (
    <button key={id} className="whost" onClick={() => d({ type: 'note', key: 'host_note' })}><Icon name={icon} size={18} />{t(id)}</button>
  ));
}
