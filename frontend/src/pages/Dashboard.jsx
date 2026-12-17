import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Alert, Button, Spinner } from "react-bootstrap";
import {
    FiUsers,
    FiUserCheck,
    FiUserX,
    FiLayers,
    FiArrowRight,
    FiRefreshCw,
    FiInbox
} from "react-icons/fi";
import { useAuth } from "../context/useAuth";
import { getAllEmployees } from "../api/employeeService";
import StatCard from "../components/StatCard";

export default function Dashboard() {

    const { user } = useAuth();

    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {

        let cancelled = false;

        const fetchEmployees = async () => {

            setLoading(true);
            setError("");

            try {
                const data = await getAllEmployees();

                if (!cancelled) {
                    setEmployees(data);
                }

            } catch {
                if (!cancelled) {
                    setError(
                        "Unable to load dashboard data. Please try again."
                    );
                }

            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchEmployees();

        return () => {
            cancelled = true;
        };

    }, [refreshKey]);

    const totalEmployees = employees.length;

    const activeEmployees = employees.filter(
        (employee) => employee.status === "Active"
    ).length;

    const inactiveEmployees = employees.filter(
        (employee) => employee.status === "Inactive"
    ).length;

    const departmentCounts = employees.reduce(
        (counts, employee) => {

            const department =
                employee.department?.trim() || "Unassigned";

            counts.set(
                department,
                (counts.get(department) || 0) + 1
            );

            return counts;

        },
        new Map()
    );

    const departmentDistribution = Array.from(
        departmentCounts.entries()
    ).sort((a, b) => b[1] - a[1]);

    const totalDepartments = departmentDistribution.filter(
        ([department]) => department !== "Unassigned"
    ).length;

    const recentEmployees = [...employees]
        .sort((a, b) => b.id - a.id)
        .slice(0, 5);

    const getInitials = (name) => {

        return (name || "Employee")
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((word) => word.charAt(0).toUpperCase())
            .join("");
    };

    return (
        <div className="dashboard-page">

            <div className="dashboard-welcome">

                <div>
                    <h2>
                        Welcome, {user?.username || "User"}!
                    </h2>

                    <p>
                        Here's an overview of your workforce.
                    </p>
                </div>

                <Link
                    to="/employees"
                    className="dashboard-action-btn"
                >
                    View employees
                    <FiArrowRight />
                </Link>

            </div>

            {loading ? (

                <div
                    className="dashboard-loading"
                    role="status"
                >
                    <Spinner
                        animation="border"
                        variant="primary"
                    />

                    <p>Loading dashboard...</p>
                </div>

            ) : error ? (

                <Alert variant="danger">

                    <p className="mb-3">{error}</p>

                    <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() =>
                            setRefreshKey((previous) => previous + 1)
                        }
                    >
                        <FiRefreshCw className="me-2" />
                        Try again
                    </Button>

                </Alert>

            ) : (

                <>

                    <section
                        className="stats-grid"
                        aria-label="Workforce statistics"
                    >

                        <StatCard
                            title="Total Employees"
                            value={totalEmployees}
                            icon={FiUsers}
                            variant="primary"
                            description="Registered workforce"
                        />

                        <StatCard
                            title="Active Employees"
                            value={activeEmployees}
                            icon={FiUserCheck}
                            variant="success"
                            description="Currently active"
                        />

                        <StatCard
                            title="Inactive Employees"
                            value={inactiveEmployees}
                            icon={FiUserX}
                            variant="warning"
                            description="Currently inactive"
                        />

                        <StatCard
                            title="Departments"
                            value={totalDepartments}
                            icon={FiLayers}
                            variant="purple"
                            description="Across the organization"
                        />

                    </section>

                    <div className="dashboard-panels">

                        <section className="dashboard-panel">

                            <div className="panel-header">
                                <h3>Department distribution</h3>

                                <p>
                                    Employees across departments
                                </p>
                            </div>

                            {departmentDistribution.length === 0 ? (

                                <div className="dashboard-empty">

                                    <FiLayers aria-hidden="true" />

                                    <h4>No departments yet</h4>

                                    <p>
                                        Department statistics will
                                        appear after employees are added.
                                    </p>

                                </div>

                            ) : (

                                <div className="department-list">

                                    {departmentDistribution.map(
                                        ([department, count]) => {

                                            const percentage =
                                                (count / totalEmployees) * 100;

                                            return (
                                                <div
                                                    className="department-item"
                                                    key={department}
                                                >

                                                    <div className="department-info">

                                                        <span>
                                                            {department}
                                                        </span>

                                                        <span>
                                                            {count} ({percentage.toFixed(0)}%)
                                                        </span>

                                                    </div>

                                                    <div
                                                        className="department-progress"
                                                        role="progressbar"
                                                        aria-label={department}
                                                        aria-valuemin={0}
                                                        aria-valuemax={100}
                                                        aria-valuenow={Math.round(percentage)}
                                                    >

                                                        <div
                                                            className="department-progress-fill"
                                                            style={{
                                                                width: `${percentage}%`
                                                            }}
                                                        />

                                                    </div>

                                                </div>
                                            );
                                        }
                                    )}

                                </div>

                            )}

                        </section>

                        <section className="dashboard-panel">

                            <div className="panel-header">

                                <h3>Recent employees</h3>

                                <p>
                                    Latest additions to your workforce
                                </p>

                            </div>

                            {recentEmployees.length === 0 ? (

                                <div className="dashboard-empty">

                                    <FiInbox aria-hidden="true" />

                                    <h4>No employees yet</h4>

                                    <p>
                                        Add your first employee
                                        to get started.
                                    </p>

                                    <Link
                                        to="/employees"
                                        className="dashboard-empty-link"
                                    >
                                        Manage employees
                                        <FiArrowRight />
                                    </Link>

                                </div>

                            ) : (

                                <div className="recent-employees">

                                    {recentEmployees.map((employee) => (

                                        <div
                                            className="recent-employee"
                                            key={employee.id}
                                        >

                                            <div
                                                className="employee-avatar"
                                                aria-hidden="true"
                                            >
                                                {getInitials(employee.name)}
                                            </div>

                                            <div className="recent-employee-info">

                                                <span className="recent-employee-name">
                                                    {employee.name}
                                                </span>

                                                <small>
                                                    {employee.department}
                                                </small>

                                            </div>

                                            <span
                                                className={`employee-status ${
                                                    employee.status === "Active"
                                                        ? "status-active"
                                                        : "status-inactive"
                                                }`}
                                            >
                                                {employee.status}
                                            </span>

                                        </div>

                                    ))}

                                </div>

                            )}

                        </section>

                    </div>

                </>

            )}

        </div>
    );
}
