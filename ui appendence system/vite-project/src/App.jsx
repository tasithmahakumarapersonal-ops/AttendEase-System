
import { useState, useEffect } from 'react';
import Employees from './pages/Employees';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import './App.css';
import Reports from './pages/Reports';

function App() {
  // Attendance records
  const [attendance, setAttendance] = useState([]);
  const [fetchLoading, setFetchLoading] = useState(true);

  // Attendance form states
  const [name, setName] = useState('');
  const [status, setStatus] = useState('Present');
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Attendance search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Load attendance records from backend
  const loadAttendance = async () => {
    try {
      const res = await fetch('http://localhost:3000/attendance');

      if (!res.ok) {
        throw new Error('Failed to fetch attendance');
      }

      const data = await res.json();
      setAttendance(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setFetchLoading(false);
    }
  };

  // Load records when the application starts
  useEffect(() => {
    let ignore = false;

    const fetchAttendance = async () => {
      try {
        const res = await fetch('http://localhost:3000/attendance');

        if (!res.ok) {
          throw new Error('Failed to fetch attendance');
        }

        const data = await res.json();

        if (!ignore) {
          setAttendance(data);
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        if (!ignore) {
          setFetchLoading(false);
        }
      }
    };

    fetchAttendance();

    return () => {
      ignore = true;
    };
  }, []);

  // Save attendance record
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('http://localhost:3000/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, status, date }),
      });

      if (res.ok) {
        setMessage('Attendance successfully recorded!');

        setName('');
        setStatus('Present');
        setDate('');

        await loadAttendance();
      } else {
        setMessage('Failed to record attendance. Please try again.');
      }
    } catch (error) {
      setMessage('Unable to connect to the server. Please try again.');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter attendance records
  const filteredAttendance = attendance.filter((record) => {

  const matchesName = record.name
    .toLowerCase()
    .includes(searchTerm.toLowerCase());

  const matchesDate =
    filterDate === '' || record.date === filterDate;

  const matchesStatus =
    filterStatus === '' ||
    record.status.toLowerCase() === filterStatus.toLowerCase();

  return matchesName && matchesDate && matchesStatus;
});

  return (
    <BrowserRouter>
      <Routes>

        {/* Dashboard Page */}
        <Route
          path="/"
          element={<Dashboard />}
        />

        {/* Employees Page */}
        <Route path="/employees" element={<Employees />} />

        {/* reports Page */}
        <Route path="/reports" element={<Reports />} />

        {/* Attendance Page */}
        <Route
          path="/attendance"
          element={
            <div className="app-container">

              <nav className="navbar">
                <h2>AttendEase</h2>
                <span>Employee Management System</span>
              </nav>

              <main className="main-content">

                <div className="welcome-text">
                  <p className="subtitle">ATTENDANCE MANAGEMENT</p>
                  <h1>Employee Attendance</h1>
                  <p>
                    Manage and record your employees' daily attendance.
                  </p>
                </div>

                <div className="attendance-card">

                  <div className="card-header">
                    <div className="icon-box">📝</div>

                    <div>
                      <h2>Mark Attendance</h2>
                      <p>Enter employee attendance details below</p>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit}>

                    <div className="form-group">
                      <label>Employee Name</label>

                      <input
                        type="text"
                        placeholder="Enter employee name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Attendance Status</label>

                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                      >
                        <option value="Present">Present</option>
                        <option value="Absent">Absent</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Attendance Date</label>

                      <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        required
                      />
                    </div>

                    {message && (
                      <div className="message">
                        {message}
                      </div>
                    )}

                    <button type="submit" disabled={loading}>
                      {loading ? 'Saving...' : 'Record Attendance'}
                    </button>

                  </form>
                </div>

                {/* Attendance Records Table */}
                <div className="records-card">

                  <div className="records-header">
                    <div>
                      <h2>Attendance Records</h2>
                      <p>View and monitor employee attendance history</p>
                    </div>

                    <span className="record-count">
                      Total: {attendance.length}
                    </span>
                  </div>


{/* Attendance Search and Filters */}
<div className="attendance-filters">

  <div className="filter-group">
    <label>Search Employee</label>
    <input
      type="text"
      placeholder="Search by employee name..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
    />
  </div>

  <div className="filter-group">
    <label>Filter by Date</label>
    <input
      type="date"
      value={filterDate}
      onChange={(e) => setFilterDate(e.target.value)}
    />
  </div>

  <div className="filter-group">
    <label>Filter by Status</label>
    <select
      value={filterStatus}
      onChange={(e) => setFilterStatus(e.target.value)}
    >
      <option value="">All Status</option>
      <option value="Present">Present</option>
      <option value="Absent">Absent</option>
    </select>
  </div>

  <button
    type="button"
    className="clear-filter-btn"
    onClick={() => {
      setSearchTerm('');
      setFilterDate('');
      setFilterStatus('');
    }}
  >
    Clear Filters
  </button>

</div>


                  {fetchLoading ? (
                    <p className="empty-message">
                        Loading attendance records...
                    </p>
                  ) : filteredAttendance.length === 0 ? (
                    <p className="empty-message">
                        Loading attendance records...
                    </p>
                  ) : (
                    <div className="table-wrapper">
                      <table>
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Employee Name</th>
                            <th>Status</th>
                            <th>Date</th>
                          </tr>
                        </thead>

                        <tbody>
                          {filteredAttendance.map((record) => (
                            <tr key={record.id}>
                              <td>{record.id}</td>
                              <td>{record.name}</td>

                              <td>
                                <span
                                  className={
                                    record.status === 'Present'
                                      ? 'status-present'
                                      : 'status-absent'
                                  }
                                >
                                  {record.status}
                                </span>
                              </td>

                              <td>{record.date}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                </div>

                <p className="footer-text">
                  © 2026 AttendEase | Employee Attendance Management System
                </p>

              </main>
            </div>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
