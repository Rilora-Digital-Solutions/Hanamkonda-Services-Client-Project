import { useEffect, useState } from "react";
import { apiFetch } from "../../utils/api";
import "./AdminDashboard.css";

const tabs = ["Dashboard", "Customer Bookings", "Manage Services", "Admin Profile"];

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const result = await apiFetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      onLogin(result.admin);
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <form className="admin-login-card" onSubmit={submit}>
        <div className="admin-login-mark">H</div>
        <p className="admin-eyebrow">HANAMKONDA TRICITY SERVICES</p>
        <h1>Administrator Login</h1>
        <label htmlFor="admin-username">Username</label>
        <input id="admin-username" value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" required />
        <label htmlFor="admin-password">Password</label>
        <input id="admin-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
        {error && <p className="admin-error" role="alert">{error}</p>}
        <button type="submit" disabled={loading}>{loading ? "Signing in…" : "Login"}</button>
      </form>
    </main>
  );
}

function StatCard({ label, value }) {
  return (
    <article className="admin-stat-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function Dashboard({ stats }) {
  return (
    <section>
      <div className="admin-section-heading">
        <div><p>Overview</p><h1>Dashboard</h1></div>
      </div>
      <div className="admin-stat-grid">
        <StatCard label="Total Bookings" value={stats?.totalBookings ?? 0} />
        <StatCard label="New Bookings" value={stats?.newBookings ?? 0} />
        <StatCard label="Confirmed" value={stats?.confirmedBookings ?? 0} />
        <StatCard label="Completed" value={stats?.completedBookings ?? 0} />
        <StatCard label="Active Services" value={stats?.totalActiveServices ?? 0} />
      </div>
    </section>
  );
}

function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    try {
      const result = await apiFetch(`/api/admin/bookings?${params}`);
      setBookings(result.bookings);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  // oxlint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { queueMicrotask(load); }, []);

  const update = async (booking, changes) => {
    await apiFetch(`/api/admin/bookings/${booking._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(changes),
    });
    load();
  };

  const remove = async (booking) => {
    if (!window.confirm(`Delete booking ${booking.bookingId}?`)) return;
    await apiFetch(`/api/admin/bookings/${booking._id}`, { method: "DELETE" });
    load();
  };

  return (
    <section>
      <div className="admin-section-heading">
        <div><p>Requests</p><h1>Customer Bookings</h1></div>
        <button type="button" className="admin-refresh" onClick={load}>Refresh</button>
      </div>
      <div className="admin-toolbar">
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, mobile or booking ID" />
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          {["New", "Contacted", "Confirmed", "In Progress", "Completed", "Cancelled"].map((item) => <option key={item}>{item}</option>)}
        </select>
        <button type="button" onClick={load}>Search</button>
      </div>
      {loading && <p className="admin-state">Loading bookings…</p>}
      {error && <p className="admin-error">{error}</p>}
      {!loading && bookings.length === 0 && <p className="admin-state">No bookings found.</p>}
      {!loading && bookings.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Booking</th><th>Customer</th><th>Service</th><th>Location</th><th>Status</th><th>Notes</th><th>Actions</th></tr></thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking._id}>
                  <td><strong>{booking.bookingId}</strong><span>{new Date(booking.createdAt).toLocaleDateString()}</span></td>
                  <td><strong>{booking.name}</strong><span>{booking.mobile}</span></td>
                  <td>{booking.service}</td>
                  <td><strong>{booking.city}</strong><span>{booking.pincode}</span></td>
                  <td>
                    <select className={`status-select status-${booking.status.toLowerCase().replaceAll(" ", "-")}`} value={booking.status} onChange={(event) => update(booking, { status: event.target.value })}>
                      {["New", "Contacted", "Confirmed", "In Progress", "Completed", "Cancelled"].map((item) => <option key={item}>{item}</option>)}
                    </select>
                  </td>
                  <td><input className="admin-note" defaultValue={booking.adminNotes} onBlur={(event) => update(booking, { adminNotes: event.target.value })} /></td>
                  <td><button type="button" className="admin-danger" onClick={() => remove(booking)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function ServicesAdmin() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", description: "", category: "General", displayOrder: 0, active: true, imageUrl: "", icon: "" });
  const [editingId, setEditingId] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const result = await apiFetch("/api/admin/services");
      setServices(result.services);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { queueMicrotask(load); }, []);

  const create = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await apiFetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setForm({ name: "", description: "", category: "General", displayOrder: 0, active: true, imageUrl: "", icon: "" });
      load();
    } catch (createError) {
      setError(createError.message || "Unable to add service.");
    }
  };

  const toggle = async (service) => {
    await apiFetch(`/api/admin/services/${service._id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !service.active }),
    });
    load();
  };

  const remove = async (service) => {
    if (!window.confirm(`Delete service ${service.name}?`)) return;
    await apiFetch(`/api/admin/services/${service._id}`, { method: "DELETE" });
    load();
  };

  const startEdit = (service) => {
    setEditingId(service._id);
    setForm({ name: service.name, description: service.description, category: service.category, displayOrder: service.displayOrder, active: service.active, imageUrl: service.imageUrl, icon: service.icon });
  };

  const cancelEdit = () => {
    setEditingId("");
    setForm({ name: "", description: "", category: "General", displayOrder: 0, active: true, imageUrl: "", icon: "" });
  };

  const update = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await apiFetch(`/api/admin/services/${editingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      cancelEdit();
      load();
    } catch (updateError) {
      setError(updateError.message || "Unable to update service.");
    }
  };

  return (
    <section>
      <div className="admin-section-heading"><div><p>Catalog</p><h1>Manage Services</h1></div></div>
      {error && <p className="admin-error">{error}</p>}
      <form className="admin-service-form" onSubmit={editingId ? update : create}>
        <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Service name" required />
        <input value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Description" />
        <input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} placeholder="Category" />
        <input value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} placeholder="Image URL" />
        <input value={form.icon} onChange={(event) => setForm({ ...form, icon: event.target.value })} placeholder="Icon or emoji" />
        <input type="number" value={form.displayOrder} onChange={(event) => setForm({ ...form, displayOrder: Number(event.target.value) })} placeholder="Display order" />
        <label><input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} /> Active</label>
        <button type="submit">{editingId ? "Update Service" : "Add Service"}</button>
        {editingId && <button type="button" onClick={cancelEdit}>Cancel</button>}
      </form>
      {loading && <p className="admin-state">Loading services…</p>}
      {!loading && (
        <div className="admin-service-grid">
          {services.map((service) => (
            <article className="admin-service-card" key={service._id}>
              <div className="admin-service-card-head">
                {service.imageUrl ? <img src={service.imageUrl} alt="" /> : <span>{service.icon || service.name.charAt(0)}</span>}
                <div><strong>{service.name}</strong><small>{service.category}</small></div>
              </div>
              <p>{service.description || "No description"}</p>
              <div className="admin-service-actions">
                <button type="button" onClick={() => toggle(service)}>{service.active ? "Deactivate" : "Activate"}</button>
                <button type="button" onClick={() => startEdit(service)}>Edit</button>
                <button type="button" className="admin-danger" onClick={() => remove(service)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function Profile({ admin, onUpdated }) {
  const [name, setName] = useState(admin.name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    try {
      const result = await apiFetch("/api/admin/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, currentPassword, newPassword }),
      });
      setCurrentPassword("");
      setNewPassword("");
      setMessage("Profile updated successfully.");
      onUpdated(result.admin);
    } catch (profileError) {
      setMessage(profileError.message || "Unable to update profile.");
    }
  };

  return (
    <section>
      <div className="admin-section-heading"><div><p>Account</p><h1>Admin Profile</h1></div></div>
      <form className="admin-profile-form" onSubmit={submit}>
        <label>Username<input value={admin.username} disabled /></label>
        <label>Display name<input value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label>Current password<input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /></label>
        <label>New password<input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></label>
        {message && <p className={message.includes("success") ? "admin-success" : "admin-error"}>{message}</p>}
        <button type="submit">Save Changes</button>
      </form>
    </section>
  );
}

export default function AdminDashboard() {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [stats, setStats] = useState(null);

  useEffect(() => {
    apiFetch("/api/admin/me")
      .then((result) => setAdmin(result.admin))
      .catch(() => setAdmin(null))
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    if (!admin) return;
    apiFetch("/api/admin/dashboard/stats")
      .then((result) => setStats(result))
      .catch(() => setStats(null));
  }, [admin]);

  useEffect(() => {
    const handleSessionExpired = () => setAdmin(null);
    window.addEventListener("hanamkonda-admin-session-expired", handleSessionExpired);
    return () => window.removeEventListener("hanamkonda-admin-session-expired", handleSessionExpired);
  }, []);

  const logout = async () => {
    await apiFetch("/api/admin/logout", { method: "POST" }).catch(() => undefined);
    setAdmin(null);
  };

  if (checking) return <main className="admin-login-page"><p className="admin-state">Checking admin session…</p></main>;
  if (!admin) return <Login onLogin={setAdmin} />;

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand"><span>H</span><div><strong>Hanamkonda</strong><small>Tricity Services</small></div></div>
        <nav>
          {tabs.map((tab) => (
            <button type="button" className={activeTab === tab ? "active" : ""} key={tab} onClick={() => setActiveTab(tab)}>{tab}</button>
          ))}
        </nav>
        <button type="button" className="admin-logout" onClick={logout}>Logout</button>
      </aside>
      <div className="admin-content">
        {activeTab === "Dashboard" && <Dashboard stats={stats} />}
        {activeTab === "Customer Bookings" && <Bookings />}
        {activeTab === "Manage Services" && <ServicesAdmin />}
        {activeTab === "Admin Profile" && <Profile admin={admin} onUpdated={setAdmin} />}
      </div>
    </main>
  );
}
