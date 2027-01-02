import { useCallback, useEffect, useState } from 'react';
import AuthPanel from './components/AuthPanel.jsx';
import InputField from './components/InputField.jsx';
import SubmissionList from './components/SubmissionList.jsx';
import {
  apiRequest,
  clearSession,
  getStoredToken,
  getStoredUser,
  saveSession,
} from './lib/api.js';
import './App.css';

const SERVICES = [
  'General Consultation',
  'Technical Discovery Call',
  'Follow-Up Session',
  'Onboarding Meeting',
  'Project Review',
];

const TIME_SLOTS = [
  '09:30 AM',
  '10:00 AM',
  '11:30 AM',
  '02:00 PM',
  '03:30 PM',
  '05:00 PM',
];

const INITIAL_FORM = {
  username: '',
  phone: '',
  email: '',
  service: SERVICES[0],
  appointmentDate: new Date().toISOString().slice(0, 10),
  timeSlot: TIME_SLOTS[1],
  status: 'scheduled',
  notes: '',
};

export default function App() {
  const [user, setUser] = useState(() => (getStoredToken() ? getStoredUser() : null));
  const [entries, setEntries] = useState([]);
  const [summary, setSummary] = useState({ total: 0, scheduled: 0, completed: 0, cancelled: 0 });
  const [pagination, setPagination] = useState({ page: 1, limit: 6, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const handleLogout = useCallback(() => {
    clearSession();
    setUser(null);
    setEntries([]);
    setEditingId(null);
    setForm(INITIAL_FORM);
  }, []);

  const fetchAppointments = useCallback(async () => {
    if (!getStoredToken()) return;
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '6',
      });
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter !== 'all') params.set('status', statusFilter);

      const response = await apiRequest(`/api/appointments?${params.toString()}`);
      setEntries(response.data || []);
      setPagination(response.pagination || { page: 1, limit: 6, total: 0, totalPages: 1 });
      setSummary(response.summary || { total: 0, scheduled: 0, completed: 0, cancelled: 0 });
    } catch (err) {
      if (err.status === 401) {
        handleLogout();
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, handleLogout]);

  useEffect(() => {
    if (user) {
      fetchAppointments();
    }
  }, [user, fetchAppointments]);

  const handleAuthenticated = (token, authUser) => {
    saveSession(token, authUser);
    setUser(authUser);
    setPage(1);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `/api/appointments/${editingId}` : '/api/appointments';

    try {
      await apiRequest(url, {
        method,
        body: JSON.stringify(form),
      });
      await fetchAppointments();
      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (appointment) => {
    setForm({
      username: appointment.username || '',
      phone: appointment.phone || '',
      email: appointment.email || '',
      service: appointment.service || SERVICES[0],
      appointmentDate: appointment.appointmentDate || INITIAL_FORM.appointmentDate,
      timeSlot: appointment.timeSlot || TIME_SLOTS[1],
      status: appointment.status || 'scheduled',
      notes: appointment.notes || '',
    });
    setEditingId(appointment.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStatusChange = async (id, nextStatus) => {
    setError(null);
    try {
      await apiRequest(`/api/appointments/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      await fetchAppointments();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    setError(null);
    try {
      await apiRequest(`/api/appointments/${id}`, { method: 'DELETE' });
      if (editingId === id) resetForm();
      await fetchAppointments();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!user) {
    return (
      <main className="page-shell auth-shell">
        <AuthPanel onAuthenticated={handleAuthenticated} />
      </main>
    );
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <div>
          <span className="eyebrow">Full-Stack Appointment System</span>
          <h1>Appointment Dashboard</h1>
        </div>
        <div className="user-controls">
          <div className="user-badge">
            <strong>{user.name}</strong>
            <span>{user.email}</span>
          </div>
          <button type="button" className="cancel-btn" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </header>

      <section className="stats-grid" aria-label="Appointment metrics">
        <div className="stat-card">
          <span className="stat-label">Total Bookings</span>
          <strong className="stat-value">{summary.total}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Scheduled</span>
          <strong className="stat-value text-blue">{summary.scheduled}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Completed</span>
          <strong className="stat-value text-green">{summary.completed}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Cancelled</span>
          <strong className="stat-value text-red">{summary.cancelled}</strong>
        </div>
      </section>

      <div className="workspace-grid">
        <section className="panel">
          <h2>{editingId ? 'Edit Appointment' : 'Book New Appointment'}</h2>
          <form onSubmit={handleSubmit} className="booking-form">
            <InputField
              label="Client Name"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="e.g. Ananya Sharma"
              autoComplete="name"
            />

            <div className="form-row">
              <InputField
                label="Phone Number"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+91 9876543210"
                autoComplete="tel"
                type="tel"
              />
              <InputField
                label="Email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="client@example.com"
                autoComplete="email"
                type="email"
              />
            </div>

            <div className="form-row">
              <label className="field">
                <span className="field__label">Service Type</span>
                <select
                  className="field__input"
                  name="service"
                  value={form.service}
                  onChange={handleChange}
                >
                  {SERVICES.map((svc) => (
                    <option key={svc} value={svc}>
                      {svc}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span className="field__label">Status</span>
                <select
                  className="field__input"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </label>
            </div>

            <div className="form-row">
              <InputField
                label="Date"
                name="appointmentDate"
                type="date"
                value={form.appointmentDate}
                onChange={handleChange}
              />

              <label className="field">
                <span className="field__label">Time Slot</span>
                <select
                  className="field__input"
                  name="timeSlot"
                  value={form.timeSlot}
                  onChange={handleChange}
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="field">
              <span className="field__label">Notes (Optional)</span>
              <textarea
                className="field__input field__textarea"
                name="notes"
                rows={2}
                value={form.notes}
                onChange={handleChange}
                placeholder="Agenda, meeting link, or special requirements"
              />
            </label>

            <div className="form-actions">
              <button type="submit" className="submit-btn" disabled={submitting}>
                {submitting
                  ? 'Saving...'
                  : editingId
                    ? 'Save Changes'
                    : 'Schedule Appointment'}
              </button>
              {editingId && (
                <button type="button" className="cancel-btn" onClick={resetForm}>
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="panel">
          <div className="list-header">
            <h2>Scheduled Appointments</h2>
            <input
              type="search"
              className="field__input search-input"
              placeholder="Search name, email, phone, service..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="filter-pills" role="group" aria-label="Filter by status">
            {['all', 'scheduled', 'completed', 'cancelled'].map((status) => (
              <button
                key={status}
                type="button"
                className={`pill-btn ${statusFilter === status ? 'active' : ''}`}
                onClick={() => {
                  setStatusFilter(status);
                  setPage(1);
                }}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>

          {error && <p className="error">{error}</p>}

          <SubmissionList
            entries={entries}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
            pagination={pagination}
            onPageChange={setPage}
          />
        </section>
      </div>
    </main>
  );
}
