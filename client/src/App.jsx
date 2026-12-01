import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { CircleCheck, X } from 'lucide-react';
import { API, SLOTS, tomorrow } from './shared.js';
import { Context } from './context/StudioContext.jsx';
import { AppShell } from './components/AppShell.jsx';
import { Login } from './components/Login.jsx';
// Application state, session handling and API requests.
export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('bayflow_token') || '');
  // Keep each piece of state on its own line for easy viva explanations.
  const [user, setUser] = useState(null);
  const [data, setData] = useState({
    customers: [],
    vehicles: [],
    bays: [],
    services: [],
    bookings: [],
    slots: SLOTS
  });
  const [loading, setLoading] = useState(false);
  const [connection, setConnection] = useState('loading');
  const [loadError, setLoadError] = useState('');
  const [selectedDate, setSelectedDate] = useState(tomorrow());
  const [toast, setToast] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const notify = m => setToast(m);
  const request = useCallback(async (path, options = {}) => {
    let res;
    try {
      res = await fetch(API + path, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...options.headers
        }
      });
    }
    catch {
      throw new Error('Cannot reach BayFlow API. Check that the backend is running.');
    }
    let body = await res.json().catch(() => ({ error: 'Invalid server response' }));
    if (!res.ok) {
      if (res.status === 401) {
        localStorage.removeItem('bayflow_token');
        setToken('');
      }
      throw new Error(body.error || `HTTP ${res.status}`);
    }
    return body;
  }, [token]);
  const reload = useCallback(async () => {
    if (!token)
      return false;
    setLoading(true);
    setConnection('loading');
    try {
      const payload = await request('/bootstrap');
      setData(payload);
      setConnection('online');
      setLoadError('');
      setUser(u => u || payload.staff || null);
      return true;
    }
    catch (e) {
      setConnection('offline');
      setLoadError(e.message || 'API unavailable');
      return false;
    }
    finally {
      setLoading(false);
    }
  }, [token, request]);
  useEffect(() => {
    reload();
  }, [reload]);
  async function login(email, password) {
    setAuthBusy(true);
    setAuthError('');
    try {
      const res = await fetch(API + '/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const body = await res.json();
      if (!res.ok)
        throw new Error(body.error || 'Login failed');
      localStorage.setItem('bayflow_token', body.token);
      setUser(body.user);
      setToken(body.token);
    }
    catch (e) {
      setAuthError(e.message + ' — check server and credentials');
    }
    finally {
      setAuthBusy(false);
    }
  }
  async function mutate(path, body, method = 'POST', success = 'Saved') {
    try {
      await request(path, { method, body: JSON.stringify(body) });
      await reload();
      notify(success);
      return true;
    }
    catch (e) {
      notify(e.message);
      return false;
    }
  }
  useEffect(() => {
    if (!toast)
      return;
    const id = setTimeout(() => setToast(''), 4300);
    return () => clearTimeout(id);
  }, [toast]);
  return <Context.Provider value={{
    token,
    setToken,
    user,
    data,
    loading,
    selectedDate,
    setSelectedDate,
    mutate,
    notify,
    reload,
    connection,
    loadError
  }}>
    <BrowserRouter>
      {token ? <AppShell /> : <Login onLogin={login} busy={authBusy} error={authError} />}
    </BrowserRouter>
    {toast && <div className="toast">
      <CircleCheck size={18} />
      {toast}
      <button type="button" onClick={() => setToast('')} aria-label="Close notification">
        <X size={15} />
      </button>
    </div>}
  </Context.Provider>;
}
