import { useState, useEffect } from "react";
import "./Employees.css";

function Employees() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [position, setPosition] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [editId, setEditId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  // Employee list state
  const [employees, setEmployees] = useState([]);

  // Load employees from backend
  const loadEmployees = async () => {
    try {
      const response = await fetch("http://localhost:3000/employees");

      if (!response.ok) {
        throw new Error("Failed to load employees");
      }

      const data = await response.json();
      setEmployees(data);
    } catch (error) {
      console.error("Error loading employees:", error);
    }
  };

  const handleEdit = (employee) => {
    setEditId(employee.id);

    setName(employee.name);
    setEmail(employee.email || "");
    setPhone(employee.phone || "");
    setPosition(employee.position || "");

    setIsEditing(true);
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this employee?",
    );

    if (!confirmDelete) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:3000/employees/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Failed to delete employee.");
        setMessageType("error");
        return;
      }

      setMessage("Employee deleted successfully!");
      setMessageType("success");

      await loadEmployees();
    } catch (error) {
      console.error("Delete error:", error);
      setMessage("Unable to connect to the server.");
      setMessageType("error");
    }
  };

  // Load employees when page opens
useEffect(() => {
  let ignore = false;

  const fetchEmployees = async () => {
    try {
      const response = await fetch(
        'http://localhost:3000/employees'
      );

      if (!response.ok) {
        throw new Error('Failed to load employees');
      }

      const data = await response.json();

      if (!ignore) {
        setEmployees(data);
      }

    } catch (error) {
      console.error('Error loading employees:', error);
    }
  };

  fetchEmployees();

  return () => {
    ignore = true;
  };
}, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setMessage("Please enter employee name.");
      setMessageType("error");
      return;
    }

    try {
      const url = isEditing
        ? `http://localhost:3000/employees/${editId}`
        : "http://localhost:3000/employees";

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          position,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Operation failed.");
        setMessageType("error");
        return;
      }

      setMessage(
        isEditing
          ? "Employee updated successfully!"
          : "Employee registered successfully!",
      );

      setMessageType("success");

      setName("");
      setEmail("");
      setPhone("");
      setPosition("");

      setEditId(null);
      setIsEditing(false);

      await loadEmployees();
    } catch (error) {
      console.error("Error:", error);
      setMessage("Unable to connect to the server.");
      setMessageType("error");
    }
  };

  return (
    <div className="employees-page">
      <div className="employees-header">
        <h1>Employee Management</h1>
        <p>Register and manage your employees</p>
      </div>

      {/* Employee Registration Form */}
      <div className="employee-form-card">
        <div className="employee-form-heading">
          <h2>Register New Employee</h2>
          <p>Enter employee details below</p>
        </div>

        {message && (
          <div className={`employee-message ${messageType}`}>{message}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="employee-input-group">
            <label>Employee Name</label>
            <input
              type="text"
              placeholder="Enter employee name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="employee-input-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="employee-input-group">
            <label>Phone Number</label>
            <input
              type="tel"
              placeholder="Enter phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="employee-input-group">
            <label>Job Position</label>
            <input
              type="text"
              placeholder="Enter job position"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
            />
          </div>

          <button type="submit" className="employee-submit-btn">
            {isEditing ? "Update Employee" : "Register Employee"}
          </button>

          {isEditing && (
            <button
              type="button"
              className="employee-cancel-btn"
              onClick={() => {
                setName("");
                setEmail("");
                setPhone("");
                setPosition("");
                setEditId(null);
                setIsEditing(false);
                setMessage("");
              }}
            >
              Cancel Edit
            </button>
          )}
        </form>
      </div>

      {/* Registered Employees List */}
      <div className="employee-list-card">
        <div className="employee-list-heading">
          <h2>Registered Employees</h2>
          <span>Total Employees: {employees.length}</span>
        </div>

        {employees.length === 0 ? (
          <p className="no-employees">No employees registered yet.</p>
        ) : (
          <div className="employee-table-wrapper">
            <table className="employee-table">
              <thead>
                <tr>
                  <th>Actions</th>
                  <th>ID</th>
                  <th>Employee Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Position</th>
                </tr>
              </thead>

              <tbody>
                {employees.map((employee) => (
                  <tr key={employee.id}>
                    <td>{employee.id}</td>
                    <td>{employee.name}</td>
                    <td>{employee.email || "-"}</td>
                    <td>{employee.phone || "-"}</td>
                    <td>{employee.position || "-"}</td>

                    {/* Edit and Delete Buttons */}
                    <td>
                      <div className="employee-actions">
                        <button
                          className="employee-edit-btn"
                          onClick={() => handleEdit(employee)}
                        >
                          Edit
                        </button>

                        <button
                          className="employee-delete-btn"
                          onClick={() => handleDelete(employee.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Employees;
