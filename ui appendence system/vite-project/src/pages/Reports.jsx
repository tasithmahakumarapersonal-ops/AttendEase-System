import { useState, useEffect } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "./Reports.css";

function Reports() {
  const [attendance, setAttendance] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    const loadAttendance = async () => {
      try {
        const response = await fetch("http://localhost:3000/attendance");

        if (!response.ok) {
          throw new Error("Failed to load attendance");
        }

        const data = await response.json();

        if (!ignore) setAttendance(data);
      } catch (error) {
        console.error("Attendance report error:", error);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadAttendance();

    return () => {
      ignore = true;
    };
  }, []);

  // PDF Export Function
  const exportPDF = (records, reportType) => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text(`AttendEase - ${reportType} Attendance Report`, 14, 20);

    doc.setFontSize(11);
    doc.text(`Generated Date: ${new Date().toLocaleDateString()}`, 14, 30);

    autoTable(doc, {
      startY: 40,
      head: [["ID", "Employee Name", "Status", "Date"]],
      body: records.map((record) => [
        record.id,
        record.name,
        record.status,
        record.date,
      ]),
    });

    doc.save(`${reportType}-Attendance-Report.pdf`);
  };

  // Daily Report
  const dailyRecords = attendance.filter(
    (record) => record.date === selectedDate,
  );

  const dailyPresent = dailyRecords.filter(
    (record) => record.status?.toLowerCase() === "present",
  ).length;

  const dailyAbsent = dailyRecords.filter(
    (record) => record.status?.toLowerCase() === "absent",
  ).length;

  // Monthly Report
  const monthlyRecords = attendance.filter((record) =>
    record.date?.startsWith(selectedMonth),
  );

  const monthlyPresent = monthlyRecords.filter(
    (record) => record.status?.toLowerCase() === "present",
  ).length;

  const monthlyAbsent = monthlyRecords.filter(
    (record) => record.status?.toLowerCase() === "absent",
  ).length;

  return (
    <div className="reports-page">
      <div className="reports-header">
        <h1>Attendance Reports</h1>
        <p>View daily and monthly attendance reports.</p>
      </div>

      {/* Daily Report */}
      <div className="report-card">
        <h2>Daily Attendance Report</h2>
        <p>Select a date to view attendance details.</p>

        <div className="report-date-filter">
          <label>Select Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>

        {!selectedDate ? (
          <p className="report-message">
            Please select a date to view the report.
          </p>
        ) : loading ? (
          <p className="report-message">Loading report...</p>
        ) : (
          <>
            <button
              className="export-pdf-btn"
              onClick={() => exportPDF(dailyRecords, "Daily")}
              disabled={dailyRecords.length === 0}
            >
              Download Daily PDF
            </button>

            <div className="report-stats">
              <div className="report-stat total-stat">
                <h3>{dailyRecords.length}</h3>
                <p>Total Attendance</p>
              </div>

              <div className="report-stat present-stat">
                <h3>{dailyPresent}</h3>
                <p>Present</p>
              </div>

              <div className="report-stat absent-stat">
                <h3>{dailyAbsent}</h3>
                <p>Absent</p>
              </div>
            </div>

            <div className="report-table-wrapper">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Employee Name</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {dailyRecords.length === 0 ? (
                    <tr>
                      <td colSpan="4">
                        No attendance records found for this date.
                      </td>
                    </tr>
                  ) : (
                    dailyRecords.map((record) => (
                      <tr key={record.id}>
                        <td>{record.id}</td>
                        <td>{record.name}</td>
                        <td>
                          <span
                            className={
                              record.status?.toLowerCase() === "present"
                                ? "report-present"
                                : "report-absent"
                            }
                          >
                            {record.status}
                          </span>
                        </td>
                        <td>{record.date}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Monthly Report */}
      <div className="report-card monthly-report-card">
        <h2>Monthly Attendance Report</h2>
        <p>Select a month to view monthly attendance statistics.</p>

        <div className="report-date-filter">
          <label>Select Month</label>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          />
        </div>

        {!selectedMonth ? (
          <p className="report-message">
            Please select a month to view the report.
          </p>
        ) : loading ? (
          <p className="report-message">Loading report...</p>
        ) : (
          <>
            <button
              className="export-pdf-btn"
              onClick={() => exportPDF(monthlyRecords, "Monthly")}
              disabled={monthlyRecords.length === 0}
            >
              Download Monthly PDF
            </button>

            <div className="report-stats">
              <div className="report-stat total-stat">
                <h3>{monthlyRecords.length}</h3>
                <p>Total Attendance</p>
              </div>

              <div className="report-stat present-stat">
                <h3>{monthlyPresent}</h3>
                <p>Present</p>
              </div>

              <div className="report-stat absent-stat">
                <h3>{monthlyAbsent}</h3>
                <p>Absent</p>
              </div>
            </div>

            <div className="report-table-wrapper">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Employee Name</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {monthlyRecords.length === 0 ? (
                    <tr>
                      <td colSpan="4">
                        No attendance records found for this month.
                      </td>
                    </tr>
                  ) : (
                    monthlyRecords.map((record) => (
                      <tr key={record.id}>
                        <td>{record.id}</td>
                        <td>{record.name}</td>
                        <td>
                          <span
                            className={
                              record.status?.toLowerCase() === "present"
                                ? "report-present"
                                : "report-absent"
                            }
                          >
                            {record.status}
                          </span>
                        </td>
                        <td>{record.date}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Reports;
