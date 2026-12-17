import { useState, useEffect } from "react";
import {
    Alert,
    Button,
    Form,
    Spinner,
    Toast,
    ToastContainer
} from "react-bootstrap";
import {
    FiPlus,
    FiSearch,
    FiEdit2,
    FiTrash2,
    FiUsers,
    FiRefreshCw,
    FiChevronLeft,
    FiChevronRight,
    FiFilter,
    FiX,
    FiCheckCircle,
    FiUpload
} from "react-icons/fi";

import { getAllEmployees } from "../api/employeeService";
import EmployeeFormModal from "../components/EmployeeFormModal";
import DeleteEmployeeModal from "../components/DeleteEmployeeModal";
import EmployeeImportModal from "../components/EmployeeImportModal";
import EmployeeExportDropdown from "../components/EmployeeExportDropdown";

const PAGE_SIZE = 8;

const salaryFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
});

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC"
});

export default function Employees() {

    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    const [search, setSearch] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const [showForm, setShowForm] = useState(false);
    const [showDelete, setShowDelete] = useState(false);
    const [showImport, setShowImport] = useState(false);

    const [selectedEmployee, setSelectedEmployee] = useState(null);

    const [notification, setNotification] = useState("");
    const [exportError, setExportError] = useState("");

    // Fetch employee records

    useEffect(() => {

        let cancelled = false;

        const fetchEmployees = async () => {

            setLoading(true);
            setError("");

            try {

                const data = await getAllEmployees();

                if (!cancelled) {
                    setEmployees(
                        [...data].sort((a, b) => b.id - a.id)
                    );
                }

            } catch (err) {

                if (!cancelled) {
                    setError(
                        err.response?.status === 401
                            ? "Your session has expired. Please sign in again."
                            : "Unable to load employees. Please try again."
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

    // Generate department filter options

    const departments = [
        ...new Set(
            employees
                .map((employee) => employee.department?.trim())
                .filter(Boolean)
        )
    ].sort((a, b) => a.localeCompare(b));

    // Search and filter employee records

    const searchTerm = search.trim().toLowerCase();

    const filteredEmployees = employees.filter((employee) => {

        const matchesSearch = [
            employee.name,
            employee.email,
            employee.department,
            employee.designation,
            employee.id
        ].some((value) =>
            String(value ?? "")
                .toLowerCase()
                .includes(searchTerm)
        );

        const matchesDepartment =
            !departmentFilter ||
            employee.department?.trim() === departmentFilter;

        const matchesStatus =
            !statusFilter ||
            employee.status === statusFilter;

        return (
            matchesSearch &&
            matchesDepartment &&
            matchesStatus
        );
    });

    // Pagination

    const totalPages = Math.max(
        1,
        Math.ceil(filteredEmployees.length / PAGE_SIZE)
    );

    const safePage = Math.min(currentPage, totalPages);

    const startIndex = (safePage - 1) * PAGE_SIZE;

    const visibleEmployees = filteredEmployees.slice(
        startIndex,
        startIndex + PAGE_SIZE
    );

    const hasFilters = Boolean(
        search || departmentFilter || statusFilter
    );

    // Formatting helpers

    const getInitials = (name) => {

        return (name || "Employee")
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((word) => word.charAt(0).toUpperCase())
            .join("");
    };

    const formatDate = (date) => {

        if (!date) {
            return "—";
        }

        const parsedDate = new Date(date);

        return Number.isNaN(parsedDate.getTime())
            ? "—"
            : dateFormatter.format(parsedDate);
    };

    // Filter handlers

    const clearFilters = () => {

        setSearch("");
        setDepartmentFilter("");
        setStatusFilter("");
        setCurrentPage(1);
    };

    // Modal handlers

    const handleAdd = () => {

        setSelectedEmployee(null);
        setShowForm(true);
    };

    const handleEdit = (employee) => {

        setSelectedEmployee(employee);
        setShowForm(true);
    };

    const handleDelete = (employee) => {

        setSelectedEmployee(employee);
        setShowDelete(true);
    };

    const closeForm = () => {

        setShowForm(false);
        setSelectedEmployee(null);
    };

    const closeDelete = () => {

        setShowDelete(false);
        setSelectedEmployee(null);
    };

    const handleSuccess = (message) => {

        setShowForm(false);
        setShowDelete(false);
        setSelectedEmployee(null);
        setNotification(message);

        clearFilters();

        setRefreshKey((previous) => previous + 1);
    };

    // Import handlers

    const handleImportOpen = () => {

        setExportError("");
        setShowImport(true);
    };

    const handleImportClose = () => {

        setShowImport(false);

        // Refresh in case an import request was partially processed
        setRefreshKey((previous) => previous + 1);
    };

    const handleImportSuccess = (result) => {

        setShowImport(false);

        const changedRecords = result.added + result.updated;

        if (changedRecords > 0) {

            clearFilters();

            setNotification(
                `Import completed: ${result.added} added, ` +
                `${result.updated} updated, ` +
                `${result.skipped} skipped, ` +
                `${result.failed} failed.`
            );
        }

        setRefreshKey((previous) => previous + 1);
    };

    // Export handlers

    const handleExportSuccess = (message) => {

        setExportError("");
        setNotification(message);
    };

    const handleExportError = (message) => {

        setNotification("");
        setExportError(message);
    };

    return (
        <div className="employees-page">

            {/* Page Heading */}

            <div className="employees-page-heading">

                <div>
                    <h2>Employee management</h2>

                    <p>
                        Manage and organize your workforce.
                    </p>
                </div>

                <div className="employee-page-actions">

                    <Button
                        variant="outline-secondary"
                        className="employee-import-btn"
                        onClick={handleImportOpen}
                        disabled={loading || Boolean(error)}
                    >
                        <FiUpload aria-hidden="true" />
                        Import
                    </Button>

                    <EmployeeExportDropdown
                        employees={employees}
                        filteredEmployees={filteredEmployees}
                        disabled={loading || Boolean(error)}
                        onSuccess={handleExportSuccess}
                        onError={handleExportError}
                    />

                    <Button
                        className="add-employee-btn"
                        onClick={handleAdd}
                    >
                        <FiPlus aria-hidden="true" />
                        Add employee
                    </Button>

                </div>

            </div>

            {/* Export Error */}

            {exportError && (

                <Alert
                    variant="danger"
                    dismissible
                    onClose={() => setExportError("")}
                >
                    {exportError}
                </Alert>

            )}

            {/* Employee Directory */}

            <section className="employees-panel">

                <div className="employees-panel-heading">

                    <div>
                        <h3>Employee directory</h3>

                        <p>
                            View and manage employee information.
                        </p>
                    </div>

                    {!loading && !error && (
                        <span className="employee-count">
                            {employees.length} employees
                        </span>
                    )}

                </div>

                {/* Search and Filters */}

                <div className="employees-toolbar">

                    <div className="employee-search">

                        <FiSearch
                            className="search-icon"
                            aria-hidden="true"
                        />

                        <Form.Control
                            type="search"
                            placeholder="Search employees..."
                            aria-label="Search employees"
                            value={search}
                            onChange={(event) => {
                                setSearch(event.target.value);
                                setCurrentPage(1);
                            }}
                        />

                    </div>

                    <div className="employee-filters">

                        <FiFilter
                            className="filter-icon"
                            aria-hidden="true"
                        />

                        <Form.Select
                            aria-label="Filter by department"
                            value={departmentFilter}
                            onChange={(event) => {
                                setDepartmentFilter(event.target.value);
                                setCurrentPage(1);
                            }}
                        >

                            <option value="">
                                All departments
                            </option>

                            {departments.map((department) => (

                                <option
                                    key={department}
                                    value={department}
                                >
                                    {department}
                                </option>

                            ))}

                        </Form.Select>

                        <Form.Select
                            aria-label="Filter by status"
                            value={statusFilter}
                            onChange={(event) => {
                                setStatusFilter(event.target.value);
                                setCurrentPage(1);
                            }}
                        >

                            <option value="">
                                All statuses
                            </option>

                            <option value="Active">
                                Active
                            </option>

                            <option value="Inactive">
                                Inactive
                            </option>

                        </Form.Select>

                        {hasFilters && (

                            <button
                                type="button"
                                className="clear-filters-btn"
                                onClick={clearFilters}
                            >
                                <FiX aria-hidden="true" />
                                Clear
                            </button>

                        )}

                    </div>

                </div>

                {/* Loading, Error and Empty States */}

                {loading ? (

                    <div
                        className="employees-loading"
                        role="status"
                    >
                        <Spinner
                            animation="border"
                            variant="primary"
                        />

                        <p>Loading employees...</p>
                    </div>

                ) : error ? (

                    <div className="employees-error">

                        <Alert variant="danger">

                            <p className="mb-3">
                                {error}
                            </p>

                            <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() =>
                                    setRefreshKey(
                                        (previous) => previous + 1
                                    )
                                }
                            >
                                <FiRefreshCw className="me-2" />
                                Try again
                            </Button>

                        </Alert>

                    </div>

                ) : filteredEmployees.length === 0 ? (

                    <div className="employees-empty">

                        <div className="employees-empty-icon">
                            {hasFilters
                                ? <FiSearch />
                                : <FiUsers />}
                        </div>

                        <h4>
                            {hasFilters
                                ? "No matching employees"
                                : "No employees yet"}
                        </h4>

                        <p>
                            {hasFilters
                                ? "Try changing your search or filters."
                                : "Add your first employee to start building your workforce."}
                        </p>

                        <Button
                            variant={hasFilters
                                ? "outline-primary"
                                : "primary"}
                            onClick={hasFilters
                                ? clearFilters
                                : handleAdd}
                        >
                            {hasFilters
                                ? "Clear filters"
                                : "Add employee"}
                        </Button>

                    </div>

                ) : (

                    <>

                        {/* Employee Table */}

                        <div
                            className="employee-table-wrapper"
                            role="region"
                            aria-label="Employee records"
                            tabIndex={0}
                        >

                            <table className="employee-table">

                                <thead>

                                    <tr>
                                        <th scope="col">Employee</th>
                                        <th scope="col">Department</th>
                                        <th scope="col">Designation</th>
                                        <th scope="col">Salary</th>
                                        <th scope="col">Joining date</th>
                                        <th scope="col">Status</th>
                                        <th scope="col">Actions</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {visibleEmployees.map((employee) => (

                                        <tr key={employee.id}>

                                            <td>

                                                <div className="employee-identity">

                                                    <div
                                                        className="employee-avatar"
                                                        aria-hidden="true"
                                                    >
                                                        {getInitials(employee.name)}
                                                    </div>

                                                    <div className="employee-identity-info">

                                                        <span className="employee-name">
                                                            {employee.name}
                                                        </span>

                                                        <span className="employee-email">
                                                            {employee.email}
                                                        </span>

                                                    </div>

                                                </div>

                                            </td>

                                            <td>
                                                {employee.department}
                                            </td>

                                            <td>
                                                {employee.designation}
                                            </td>

                                            <td className="employee-salary">

                                                {employee.salary == null
                                                    ? "—"
                                                    : salaryFormatter.format(
                                                        employee.salary
                                                    )}

                                            </td>

                                            <td className="employee-date">
                                                {formatDate(employee.joiningDate)}
                                            </td>

                                            <td>

                                                <span
                                                    className={`employee-status ${
                                                        employee.status === "Active"
                                                            ? "status-active"
                                                            : "status-inactive"
                                                    }`}
                                                >
                                                    {employee.status}
                                                </span>

                                            </td>

                                            <td>

                                                <div className="employee-actions">

                                                    <button
                                                        type="button"
                                                        className="employee-action-btn edit-action"
                                                        title="Edit employee"
                                                        aria-label={`Edit ${employee.name}`}
                                                        onClick={() =>
                                                            handleEdit(employee)
                                                        }
                                                    >
                                                        <FiEdit2 />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="employee-action-btn delete-action"
                                                        title="Delete employee"
                                                        aria-label={`Delete ${employee.name}`}
                                                        onClick={() =>
                                                            handleDelete(employee)
                                                        }
                                                    >
                                                        <FiTrash2 />
                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                        {/* Pagination */}

                        <div className="employee-pagination">

                            <span className="pagination-summary">

                                Showing {startIndex + 1}–{
                                    Math.min(
                                        startIndex + PAGE_SIZE,
                                        filteredEmployees.length
                                    )
                                } of {filteredEmployees.length} employees

                            </span>

                            <nav
                                className="pagination-controls"
                                aria-label="Employee pagination"
                            >

                                <button
                                    type="button"
                                    className="pagination-btn"
                                    aria-label="Previous page"
                                    disabled={safePage === 1}
                                    onClick={() =>
                                        setCurrentPage(safePage - 1)
                                    }
                                >
                                    <FiChevronLeft />
                                </button>

                                <span className="pagination-current">
                                    {safePage} / {totalPages}
                                </span>

                                <button
                                    type="button"
                                    className="pagination-btn"
                                    aria-label="Next page"
                                    disabled={safePage === totalPages}
                                    onClick={() =>
                                        setCurrentPage(safePage + 1)
                                    }
                                >
                                    <FiChevronRight />
                                </button>

                            </nav>

                        </div>

                    </>

                )}

            </section>

            {/* Add and Edit Modal */}

            {showForm && (

                <EmployeeFormModal
                    key={selectedEmployee?.id ?? "new"}
                    show={showForm}
                    employee={selectedEmployee}
                    onHide={closeForm}
                    onSuccess={handleSuccess}
                />

            )}

            {/* Delete Confirmation Modal */}

            {showDelete && (

                <DeleteEmployeeModal
                    show={showDelete}
                    employee={selectedEmployee}
                    onHide={closeDelete}
                    onSuccess={handleSuccess}
                />

            )}

            {/* Employee Import Modal */}

            {showImport && (

                <EmployeeImportModal
                    show={showImport}
                    onHide={handleImportClose}
                    onSuccess={handleImportSuccess}
                />

            )}

            {/* Success Notification */}

            <ToastContainer
                position="top-end"
                className="employee-toast-container"
            >

                <Toast
                    show={Boolean(notification)}
                    onClose={() => setNotification("")}
                    delay={4000}
                    autohide
                    className="employee-success-toast"
                >

                    <Toast.Header>

                        <FiCheckCircle
                            className="text-success me-2"
                            aria-hidden="true"
                        />

                        <strong className="me-auto">
                            WorkSphere
                        </strong>

                    </Toast.Header>

                    <Toast.Body>
                        {notification}
                    </Toast.Body>

                </Toast>

            </ToastContainer>

        </div>
    );
}
