import { useState } from 'react';
import DOMPurify from 'dompurify';
import { Search, UserPlus, Users, AlertCircle, RefreshCw } from 'lucide-react';
import './App.css';

const INITIAL_MEMBERS = [
  { id: 'FF-101', name: 'Amit Sharma', miles: 45000, tier: 'Gold' },
  { id: 'FF-102', name: 'Shubham Chaurasiya', miles: 120000, tier: 'Platinum' },
  { id: 'FF-103', name: 'Priya Verma', miles: 88000, tier: 'Platinum' }
];

export default function App() {
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [miles, setMiles] = useState('');
  const [errors, setErrors] = useState({});

  // Telemetry Ping Logging
  const logTelemetry = (action) => {
    console.log(`[Analytics] User interacted with End-to-End Frequent Flyer Portal: ${action}`);
  };

  // Search logic with simulated 3G latency indicator
  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
    }, 400);
  };

  // Form submission with XSS protection & validation
  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!name.trim()) newErrors.name = 'Full name is required';
    if (!miles || isNaN(miles) || Number(miles) <= 0) {
      newErrors.miles = 'Enter valid accumulated miles';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);

    // Sanitize user inputs against XSS Injection
    const sanitizedName = DOMPurify.sanitize(name.trim());
    const numericMiles = parseInt(miles, 10);

    const newMember = {
      id: `FF-${Math.floor(100 + Math.random() * 900)}`,
      name: sanitizedName,
      miles: numericMiles,
      tier: numericMiles >= 50000 ? 'Platinum' : 'Gold'
    };

    setTimeout(() => {
      setMembers((prev) => [newMember, ...prev]);
      setName('');
      setMiles('');
      setIsLoading(false);
      logTelemetry('Add New Member');
    }, 600);
  };

  const filteredMembers = members.filter((m) =>
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="portal-wrapper" role="main">
      {/* Top Bar Header */}
      <header className="portal-header">
        <div>
          <h1 className="portal-title">Frequent Flyer Portal</h1>
          <p className="portal-subtitle">Floor Staff Operations & Member Verification System</p>
        </div>
        <div className="badge-live">
          <span className="pulse-dot"></span>
          System Operational
        </div>
      </header>

      <div className="portal-content">
        {/* Registration Form Section */}
        <section className="section-card" aria-labelledby="form-heading">
          <h2 id="form-heading" className="section-title">
            <UserPlus size={20} /> Register New Member
          </h2>

          <form onSubmit={handleSubmit} noValidate className="form-grid">
            <div className="form-group">
              <label htmlFor="member-name" className="form-label">Full Name</label>
              <input
                id="member-name"
                type="text"
                placeholder="e.g. Rahul Mehta"
                className={`form-input ${errors.name ? 'input-error' : ''}`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'name-error' : undefined}
              />
              {errors.name && <span id="name-error" className="error-message">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="member-miles" className="form-label">Accumulated Miles</label>
              <input
                id="member-miles"
                type="number"
                placeholder="e.g. 50000"
                className={`form-input ${errors.miles ? 'input-error' : ''}`}
                value={miles}
                onChange={(e) => setMiles(e.target.value)}
                aria-invalid={!!errors.miles}
                aria-describedby={errors.miles ? 'miles-error' : undefined}
              />
              {errors.miles && <span id="miles-error" className="error-message">{errors.miles}</span>}
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-submit" aria-label="Register New Member">
                Register Member
              </button>
            </div>
          </form>
        </section>

        {/* Directory & Table Section */}
        <section className="section-card" aria-labelledby="directory-heading">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 id="directory-heading" className="section-title" style={{ margin: 0 }}>
              <Users size={20} /> Member Directory
            </h2>
            {isLoading && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                <span className="spinner-ring" role="status" aria-label="Syncing data"></span>
                Syncing...
              </div>
            )}
          </div>

          <div className="search-wrapper">
            <Search className="search-icon" size={18} />
            <input
              id="search-input"
              type="search"
              className="form-input search-input"
              placeholder="Search by Member Name or Unique ID..."
              value={searchTerm}
              onChange={handleSearch}
              aria-label="Search frequent flyer directory"
            />
          </div>

          {/* Directory Content / Empty State */}
          {filteredMembers.length === 0 && !isLoading ? (
            <div className="empty-state" role="status">
              <AlertCircle size={32} color="var(--text-muted)" />
              <p className="empty-state-title">No data found</p>
              <p className="empty-state-text">No member profiles matched your query parameters.</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Member ID</th>
                    <th scope="col">Passenger Name</th>
                    <th scope="col">Total Miles</th>
                    <th scope="col">Tier Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMembers.map((m) => (
                    <tr key={m.id}>
                      <td style={{ fontWeight: 600, fontFamily: 'monospace' }}>{m.id}</td>
                      <td>{m.name}</td>
                      <td>{m.miles.toLocaleString()} miles</td>
                      <td>
                        <span className={`tier-badge ${m.tier === 'Platinum' ? 'tier-platinum' : 'tier-gold'}`}>
                          {m.tier}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}