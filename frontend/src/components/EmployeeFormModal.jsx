
import { useState } from "react";
import {
    Modal,
    Form,
    Button,
    Alert,
    Spinner
} from "react-bootstrap";
import {
    FiUserPlus,
    FiEdit2,
    FiSave
} from "react-icons/fi";
import {
    addEmployee,
    updateEmployee
} from "../api/employeeService";

const initialFormData = {
    name: "",
    email: "",
    department: "",
    designation: "",
    salary: "",
    joiningDate: "",
    status: "Active"
};

export default function EmployeeFormModal({
    show,
    onHide,
    employee,
    onSuccess
}) {

    const isEditing = Boolean(employee?.id);

    const [formData, setFormData] = useState(() =>
        employee
            ? {
                name: employee.name || "",
                email: employee.email || "",
                department: employee.department || "",
                designation: employee.designation || "",
                salary: employee.salary ?? "",
                joiningDate: employee.joiningDate || "",
                status: employee.status || "Active"
            }
            : { ...initialFormData }
    );

    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (event) => {

        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleClose = () => {

        if (!submitting) {
            onHide();
        }
    };

    const handleSubmit = async (event) => {

        event.preventDefault();
        setError("");

        const employeeData = {
            name: formData.name.trim(),
            email: formData.email.trim().toLowerCase(),
            department: formData.department.trim(),
            designation: formData.designation.trim(),
            salary: Number(formData.salary),
            joiningDate: formData.joiningDate,
            status: formData.status
        };

        if (
            !employeeData.name ||
            !employeeData.email ||
            !employeeData.department ||
            !employeeData.designation ||
            !formData.salary.trim?.() && formData.salary === "" ||
            !employeeData.joiningDate
        ) {
            setError("Please complete all required fields.");
            return;
        }

        if (
            !Number.isFinite(employeeData.salary) ||
            employeeData.salary < 0 ||
            employeeData.salary > 9999999999.99
        ) {
            setError("Please enter a valid salary amount.");
            return;
        }

        if (
            !["Active", "Inactive"].includes(employeeData.status)
        ) {
            setError("Please select a valid employee status.");
            return;
        }

        setSubmitting(true);

        try {

            if (isEditing) {
                await updateEmployee(
                    employee.id,
                    employeeData
                );
            } else {
                await addEmployee(employeeData);
            }

        } catch (err) {

            if (err.response?.status === 409) {
                setError(
                    "An employee with this email already exists."
                );
            } else if (err.response?.status === 400) {
                setError(
                    "Please check the employee details and try again."
                );
            } else if (err.response?.status === 404) {
                setError(
                    "This employee record could not be found."
                );
            } else if (err.response?.status === 401) {
                setError(
                    "Your session has expired. Please sign in again."
                );
            } else {
                setError(
                    "Unable to save the employee. Please try again."
                );
            }

            setSubmitting(false);
            return;
        }

        setSubmitting(false);

        onSuccess(
            isEditing
                ? "Employee updated successfully."
                : "Employee added successfully."
        );
    };

    return (
        <Modal
            show={show}
            onHide={handleClose}
            centered
            scrollable
            size="lg"
            fullscreen="sm-down"
            backdrop={submitting ? "static" : true}
            keyboard={!submitting}
            className="employee-form-modal"
            aria-labelledby="employee-form-title"
        >

            <Form onSubmit={handleSubmit}>

                <Modal.Header closeButton={!submitting}>

                    <div className="employee-modal-heading">

                        <div className="employee-modal-icon">
                            {isEditing
                                ? <FiEdit2 />
                                : <FiUserPlus />}
                        </div>

                        <div>
                            <Modal.Title id="employee-form-title">
                                {isEditing
                                    ? "Edit employee"
                                    : "Add employee"}
                            </Modal.Title>

                            <p>
                                {isEditing
                                    ? "Update the employee's information."
                                    : "Enter the employee's information."}
                            </p>
                        </div>

                    </div>

                </Modal.Header>

                <Modal.Body>

                    {error && (
                        <Alert variant="danger">
                            {error}
                        </Alert>
                    )}

                    <fieldset disabled={submitting}>

                        <div className="form-section-title">
                            Personal information
                        </div>

                        <div className="row g-3 mb-4">

                            <Form.Group className="col-12 col-md-6">

                                <Form.Label htmlFor="employeeName">
                                    Full name *
                                </Form.Label>

                                <Form.Control
                                    id="employeeName"
                                    name="name"
                                    type="text"
                                    placeholder="Enter full name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    maxLength={150}
                                    required
                                />

                            </Form.Group>

                            <Form.Group className="col-12 col-md-6">

                                <Form.Label htmlFor="employeeEmail">
                                    Email address *
                                </Form.Label>

                                <Form.Control
                                    id="employeeEmail"
                                    name="email"
                                    type="email"
                                    placeholder="name@example.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    maxLength={254}
                                    required
                                />

                            </Form.Group>

                        </div>

                        <div className="form-section-title">
                            Employment details
                        </div>

                        <div className="row g-3">

                            <Form.Group className="col-12 col-md-6">

                                <Form.Label htmlFor="employeeDepartment">
                                    Department *
                                </Form.Label>

                                <Form.Control
                                    id="employeeDepartment"
                                    name="department"
                                    type="text"
                                    placeholder="e.g. Information Technology"
                                    value={formData.department}
                                    onChange={handleChange}
                                    maxLength={100}
                                    required
                                />

                            </Form.Group>

                            <Form.Group className="col-12 col-md-6">

                                <Form.Label htmlFor="employeeDesignation">
                                    Designation *
                                </Form.Label>

                                <Form.Control
                                    id="employeeDesignation"
                                    name="designation"
                                    type="text"
                                    placeholder="e.g. Software Developer"
                                    value={formData.designation}
                                    onChange={handleChange}
                                    maxLength={150}
                                    required
                                />

                            </Form.Group>

                            <Form.Group className="col-12 col-md-6">

                                <Form.Label htmlFor="employeeSalary">
                                    Salary (₹) *
                                </Form.Label>

                                <Form.Control
                                    id="employeeSalary"
                                    name="salary"
                                    type="number"
                                    placeholder="Enter salary"
                                    value={formData.salary}
                                    onChange={handleChange}
                                    min="0"
                                    max="9999999999.99"
                                    step="0.01"
                                    required
                                />

                            </Form.Group>

                            <Form.Group className="col-12 col-md-6">

                                <Form.Label htmlFor="employeeJoiningDate">
                                    Joining date *
                                </Form.Label>

                                <Form.Control
                                    id="employeeJoiningDate"
                                    name="joiningDate"
                                    type="date"
                                    value={formData.joiningDate}
                                    onChange={handleChange}
                                    required
                                />

                            </Form.Group>

                            <Form.Group className="col-12 col-md-6">

                                <Form.Label htmlFor="employeeStatus">
                                    Status *
                                </Form.Label>

                                <Form.Select
                                    id="employeeStatus"
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="Active">
                                        Active
                                    </option>

                                    <option value="Inactive">
                                        Inactive
                                    </option>
                                </Form.Select>

                            </Form.Group>

                        </div>

                    </fieldset>

                </Modal.Body>

                <Modal.Footer>

                    <Button
                        type="button"
                        variant="outline-secondary"
                        onClick={handleClose}
                        disabled={submitting}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        className="employee-save-btn"
                        disabled={submitting}
                    >

                        {submitting ? (
                            <>
                                <Spinner
                                    animation="border"
                                    size="sm"
                                    className="me-2"
                                />
                                Saving...
                            </>
                        ) : (
                            <>
                                <FiSave className="me-2" />

                                {isEditing
                                    ? "Save changes"
                                    : "Save employee"}
                            </>
                        )}

                    </Button>

                </Modal.Footer>

            </Form>

        </Modal>
    );
}
