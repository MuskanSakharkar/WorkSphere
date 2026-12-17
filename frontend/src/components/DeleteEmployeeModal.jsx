
import { useState } from "react";
import {
    Modal,
    Button,
    Alert,
    Spinner
} from "react-bootstrap";
import {
    FiTrash2,
    FiAlertTriangle
} from "react-icons/fi";
import { deleteEmployee } from "../api/employeeService";

export default function DeleteEmployeeModal({
    show,
    onHide,
    employee,
    onSuccess
}) {

    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");

    const handleClose = () => {

        if (!deleting) {
            onHide();
        }
    };

    const handleDelete = async () => {

        if (!employee?.id || deleting) {
            return;
        }

        setDeleting(true);
        setError("");

        try {

            await deleteEmployee(employee.id);

        } catch (err) {

            if (err.response?.status === 404) {
                setError(
                    "This employee record could not be found."
                );
            } else if (err.response?.status === 401) {
                setError(
                    "Your session has expired. Please sign in again."
                );
            } else {
                setError(
                    "Unable to delete the employee. Please try again."
                );
            }

            setDeleting(false);
            return;
        }

        setDeleting(false);

        onSuccess("Employee deleted successfully.");
    };

    return (
        <Modal
            show={show}
            onHide={handleClose}
            centered
            backdrop={deleting ? "static" : true}
            keyboard={!deleting}
            className="delete-employee-modal"
            aria-labelledby="delete-employee-title"
        >

            <Modal.Header closeButton={!deleting}>

                <div className="delete-modal-icon">
                    <FiTrash2 aria-hidden="true" />
                </div>

            </Modal.Header>

            <Modal.Body>

                <Modal.Title id="delete-employee-title">
                    Delete employee?
                </Modal.Title>

                <p className="delete-modal-description">

                    Are you sure you want to delete{" "}

                    <strong>
                        {employee?.name || "this employee"}
                    </strong>

                    {" "}from WorkSphere?

                </p>

                <div className="delete-warning">

                    <FiAlertTriangle aria-hidden="true" />

                    <span>
                        This action is permanent and cannot be undone.
                    </span>

                </div>

                {error && (
                    <Alert
                        variant="danger"
                        className="mt-3 mb-0"
                    >
                        {error}
                    </Alert>
                )}

            </Modal.Body>

            <Modal.Footer>

                <Button
                    variant="outline-secondary"
                    onClick={handleClose}
                    disabled={deleting}
                >
                    Cancel
                </Button>

                <Button
                    variant="danger"
                    className="employee-delete-btn"
                    onClick={handleDelete}
                    disabled={deleting || !employee?.id}
                >

                    {deleting ? (
                        <>
                            <Spinner
                                animation="border"
                                size="sm"
                                className="me-2"
                            />
                            Deleting...
                        </>
                    ) : (
                        <>
                            <FiTrash2 className="me-2" />
                            Delete employee
                        </>
                    )}

                </Button>

            </Modal.Footer>

        </Modal>
    );
}
