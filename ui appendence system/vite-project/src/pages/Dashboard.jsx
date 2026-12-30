import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  UsersRound,
  CalendarCheck,
  ChartNoAxesCombined,
  Bell,
  ChevronRight,
  UserRoundCheck,
  UserRoundX,
  ClipboardCheck,
  Activity,
  Clock3,
} from "lucide-react";

import "./Dashboard.css";

function Dashboard() {
  const [totalEmployees, setTotalEmployees] = useState(0);
  const [presentToday, setPresentToday] = useState(0);
  const [absentToday, setAbsentToday] = useState(0);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [employeesResponse, attendanceResponse] = await Promise.all([
          fetch("http://localhost:3000/employees"),
          fetch("http://localhost:3000/attendance"),
        ]);

        if (!employeesResponse.ok || !attendanceResponse.ok) {
          throw new Error("Failed to fetch dashboard data");
        }

        const employeesData = await employeesResponse.json();
        const attendanceData = await attendanceResponse.json();
        setRecentActivity(attendanceData.slice(0, 5));

        // Total registered employees
        setTotalEmployees(employeesData.length);

        // Get today's date in YYYY-MM-DD format
        const now = new Date();
        const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

        // Filter today's attendance records
        const todayAttendance = attendanceData.filter(
          (record) => record.date === today,
        );

        // Count present and absent employees
        const presentCount = todayAttendance.filter(
          (record) => record.status?.toLowerCase() === "present",
        ).length;

        const absentCount = todayAttendance.filter(
          (record) => record.status?.toLowerCase() === "absent",
        ).length;

        setPresentToday(presentCount);
        setAbsentToday(absentCount);
      } catch (error) {
        console.error("Dashboard data error:", error);
      }
    };

    loadDashboardData();
  }, []);

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">
            <CalendarCheck size={27} strokeWidth={2.3} />
          </div>

          <div className="brand-text">
            <h2>AttendEase</h2>
            <p>Attendance System</p>
          </div>
        </div>

        <div className="sidebar-label">MAIN MENU</div>

        <nav className="sidebar-nav">
          <Link to="/" className="nav-item active">
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </Link>

          <Link to="/attendance" className="nav-item">
            <CalendarCheck size={20} />
            <span>Attendance</span>
          </Link>

          <Link to="/employees" className="nav-item disabled">
            <UsersRound size={20} />
            <span>Employees</span>
          </Link>

          <Link to="/reports" className="nav-item">
            <ChartNoAxesCombined size={20} />
            <span>Reports</span>
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-avatar">AD</div>

          <div className="admin-info">
            <h4>Administrator</h4>
            <p>System Admin</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        {/* Top Header */}
        <header className="top-header">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back! Here's your attendance overview.</p>
          </div>

          <div className="header-actions">
            <div className="notification-icon" title="Notifications">
              <Bell size={20} />
              <span className="notification-dot"></span>
            </div>

            <div className="header-profile">
              <div className="profile-avatar">AD</div>
              <span>Admin</span>
            </div>
          </div>
        </header>

        {/* Welcome Banner */}
        <section className="welcome-banner">
          <div className="welcome-content">
            <span className="welcome-tag">EMPLOYEE MANAGEMENT SYSTEM</span>

            <h2>Welcome to AttendEase</h2>

            <p>
              A smarter way to manage your workforce. Track attendance, organize
              employee records and monitor daily activities with ease.
            </p>
          </div>

          <div className="welcome-visual">
            <div className="visual-circle circle-one"></div>
            <div className="visual-circle circle-two"></div>

            <div className="visual-calendar">
              <CalendarCheck size={48} strokeWidth={1.5} />
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-heading">
              <span>Total Employees</span>

              <div className="stat-icon blue-icon">
                <UsersRound size={22} />
              </div>
            </div>

            <h2>{totalEmployees}</h2>
            <p>Registered employees</p>
          </div>

          <div className="stat-card">
            <div className="stat-heading">
              <span>Present Today</span>

              <div className="stat-icon green-icon">
                <UserRoundCheck size={22} />
              </div>
            </div>

            <h2>{presentToday}</h2>
            <p>Employees present today</p>
          </div>

          <div className="stat-card">
            <div className="stat-heading">
              <span>Absent Today</span>

              <div className="stat-icon red-icon">
                <UserRoundX size={22} />
              </div>
            </div>

            <h2>{absentToday}</h2>
            <p>Employees absent today</p>
          </div>
        </section>

        {/* Main Dashboard Sections */}
        <section className="content-grid">
          {/* Attendance Overview */}
          <div className="content-card attendance-overview">
            <div className="section-heading">
              <div className="heading-title">
                <div className="heading-icon">
                  <Activity size={19} />
                </div>

                <div>
                  <h3>Attendance Overview</h3>
                  <p>Daily attendance statistics</p>
                </div>
              </div>

              <span className="overview-badge">Overview</span>
            </div>

            <div className="attendance-chart">
              <div className="chart-summary">
                <div>
                  <span className="chart-dot present-dot"></span>
                  <span>Present</span>
                </div>

                <strong>{presentToday}</strong>
              </div>

              <div className="chart-bar-bg">
                <div
                  className="chart-bar present-bar"
                  style={{
                    width: `${
                      presentToday + absentToday === 0
                        ? 0
                        : (presentToday / (presentToday + absentToday)) * 100
                    }%`,
                  }}
                ></div>
              </div>

              <div className="chart-summary">
                <div>
                  <span className="chart-dot absent-dot"></span>
                  <span>Absent</span>
                </div>

                <strong>{absentToday}</strong>
              </div>

              <div className="chart-bar-bg">
                <div
                  className="chart-bar absent-bar"
                  style={{
                    width: `${
                      presentToday + absentToday === 0
                        ? 0
                        : (absentToday / (presentToday + absentToday)) * 100
                    }%`,
                  }}
                ></div>
              </div>

              <p className="chart-footer">Today's attendance statistics</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="content-card quick-actions">
            <div className="section-heading">
              <div className="heading-title">
                <div className="heading-icon">
                  <ClipboardCheck size={19} />
                </div>

                <div>
                  <h3>Quick Actions</h3>
                  <p>Frequently used functions</p>
                </div>
              </div>
            </div>

            <Link to="/attendance" className="action-link">
              <div className="action-icon">
                <CalendarCheck size={20} />
              </div>

              <div className="action-text">
                <h4>Mark Attendance</h4>
                <p>Record employee attendance</p>
              </div>

              <ChevronRight size={19} className="action-arrow" />
            </Link>

            <Link to="/employees" className="action-link">
              <div className="action-icon employee-action">
                <UsersRound size={20} />
              </div>

              <div className="action-text">
                <h4>Manage Employees</h4>
                <p>Employee management</p>
              </div>

              <ChevronRight size={19} className="action-arrow" />
            </Link>
          </div>
        </section>

        {/* Recent Activity */}
        <section className="content-card recent-activity">
          <div className="section-heading">
            <div className="heading-title">
              <div className="heading-icon">
                <Clock3 size={19} />
              </div>

              <div>
                <h3>Recent Activity</h3>
                <p>Latest employee attendance updates</p>
              </div>
            </div>
          </div>
          \
          <div className="activity-list">
            {recentActivity.length === 0 ? (
              <div className="activity-empty">
                No recent activity available.
              </div>
            ) : (
              recentActivity.map((record) => (
                <div className="activity-item" key={record.id}>
                  <div
                    className={`activity-status ${
                      record.status?.toLowerCase() === "present"
                        ? "activity-present"
                        : "activity-absent"
                    }`}
                  >
                    {record.status?.toLowerCase() === "present" ? (
                      <UserRoundCheck size={20} />
                    ) : (
                      <UserRoundX size={20} />
                    )}
                  </div>

                  <div className="activity-details">
                    <h4>{record.name}</h4>
                    <p>
                      Marked as {record.status} · {record.date}
                    </p>
                  </div>

                  <span
                    className={`activity-badge ${
                      record.status?.toLowerCase() === "present"
                        ? "badge-present"
                        : "badge-absent"
                    }`}
                  >
                    {record.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="dashboard-footer">
          <span>© 2026 AttendEase</span>
          <span>Employee Attendance Management System</span>
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
