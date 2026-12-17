import { useRef, useState } from "react";
import {
    Modal,
    Button,
    Form,
    Alert,
    Spinner
} from "react-bootstrap";

import {
    FiUploadCloud,
    FiDownload,
    FiFileText,
    FiCheckCircle,
    FiAlertCircle,
    FiX,
    FiUpload
} from "react-icons/fi";

import {
    previewExcelImport,
    importEmployeeRows
} from "../api/employeeFileService";

import {
    parseEmployeeCSV,
    downloadCSVTemplate
} from "../utils/employeeFileUtils";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function EmployeeImportModal({
    show,
    onHide,
    onSuccess
}) {
    const fileInputRef = useRef(null);

    const [file, setFile] = useState(null);
    const [rows, setRows] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [importing, setImporting] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [updateExisting, setUpdateExisting] = useState(true);
    const [result, setResult] = useState(null);

    const busy = loading || importing;

    const handleFile = async (selectedFile) => {
        if (!selectedFile || busy || result) return;

        setError("");
        setRows([]);
        setFile(null);

        const extension = selectedFile.name
            .split(".")
            .pop()
            .toLowerCase();

        if (!["csv", "xlsx", "xls"].includes(extension)) {
            setError("Please select a CSV or Excel file.");
            return;
        }

        if (selectedFile.size > MAX_FILE_SIZE) {
            setError("File size cannot exceed 5 MB.");
            return;
        }

        setFile(selectedFile);
        setLoading(true);

        try {
            const data = extension === "csv"
                ? await parseEmployeeCSV(selectedFile)
                : await previewExcelImport(selectedFile);

            setRows(data);

        } catch (err) {
            setError(
                err.response?.status === 401
                    ? "Your session has expired. Please sign in again."
                    : err.response?.data?.message ||
                      err.response?.data?.detail ||
                      (err.response
                          ? "Unable to read the file. Check the required columns and file format."
                          : err.message) ||
                      "Unable to process the selected file."
            );

            setFile(null);

        } finally {
            setLoading(false);
        }
    };

    const handleDrop = (event) => {
        event.preventDefault();
        setDragging(false);

        if (!busy && !result) {
            handleFile(event.dataTransfer.files[0]);
        }
    };

    const removeFile = () => {
        setFile(null);
        setRows([]);
        setError("");

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleImport = async () => {
        if (!rows.length || busy || result) return;

        setImporting(true);
        setError("");

        try {
            const importResult = await importEmployeeRows(
                rows,
                updateExisting
            );

            setResult(importResult);

        } catch (err) {
            setError(
                err.response?.status === 401
                    ? "Your session has expired. Please sign in again."
                    : "Unable to confirm the import result. Refresh the employee directory before retrying."
            );

        } finally {
            setImporting(false);
        }
    };

    const handleClose = () => {
        if (busy) return;

        if (result) {
            onSuccess(result);
        } else {
            onHide();
        }
    };

    return (
        <Modal
            show={show}
            onHide={handleClose}
            size="xl"
            centered
            scrollable
            fullscreen="sm-down"
            backdrop={busy ? "static" : true}
            keyboard={!busy}
            className="employee-import-modal"
            aria-labelledby="employee-import-title"
        >
            <Modal.Header closeButton={!busy}>
                <div className="employee-modal-heading">
                    <div className="employee-modal-icon">
                        <FiUploadCloud />
                    </div>

                    <div>
                        <Modal.Title id="employee-import-title">
                            Import employees
                        </Modal.Title>

                        <p>
                            Add or update employee records in bulk.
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

                {!result ? (
                    <>
                        {/* Template download */}
                        <div className="import-template-box">
                            <div>
                                <strong>Need a sample file?</strong>

                                <p>
                                    Download our template with the
                                    required employee columns.
                                </p>
                            </div>

                            <Button
                                variant="outline-primary"
                                size="sm"
                                onClick={downloadCSVTemplate}
                                disabled={busy}
                            >
                                <FiDownload className="me-2" />
                                Download template
                            </Button>
                        </div>

                        {/* File input */}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".csv,.xlsx,.xls"
                            hidden
                            disabled={busy}
                            onChange={(event) => {
                                const selectedFile =
                                    event.target.files[0];

                                event.target.value = "";

                                handleFile(selectedFile);
                            }}
                        />

                        {!file && (
                            <div
                                className={
                                    `import-dropzone ${
                                        dragging ? "dragging" : ""
                                    }`
                                }
                                onDragOver={(event) => {
                                    event.preventDefault();

                                    if (!busy) setDragging(true);
                                }}
                                onDragLeave={() =>
                                    setDragging(false)
                                }
                                onDrop={handleDrop}
                            >
                                <div className="import-upload-icon">
                                    <FiUploadCloud />
                                </div>

                                <h5>Drag and drop your file here</h5>

                                <p>or browse files from your device</p>

                                <Button
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    disabled={busy}
                                >
                                    Browse files
                                </Button>

                                <small>
                                    CSV, XLSX, XLS · Maximum 5 MB
                                </small>
                            </div>
                        )}

                        {/* Selected file */}
                        {file && (
                            <div className="import-selected-file">
                                <div className="import-file-icon">
                                    <FiFileText />
                                </div>

                                <div className="import-file-info">
                                    <strong>{file.name}</strong>

                                    <small>
                                        {(file.size / 1024).toFixed(1)} KB
                                        {rows.length > 0 &&
                                            ` · ${rows.length} records`}
                                    </small>
                                </div>

                                <button
                                    type="button"
                                    className="import-remove-file"
                                    aria-label="Remove selected file"
                                    onClick={removeFile}
                                    disabled={busy}
                                >
                                    <FiX />
                                </button>
                            </div>
                        )}

                        {/* Loading */}
                        {loading && (
                            <div className="import-loading">
                                <Spinner
                                    animation="border"
                                    size="sm"
                                    role="status"
                                />
                                <span>Reading employee records...</span>
                            </div>
                        )}

                        {/* Data preview */}
                        {rows.length > 0 && !loading && (
                            <>
                                <div className="import-preview-heading">
                                    <h5>Data preview</h5>

                                    <span>
                                        Showing {Math.min(rows.length, 5)}
                                        {" "}of {rows.length} records
                                    </span>
                                </div>

                                <div
                                    className="import-preview-table-wrapper"
                                    role="region"
                                    aria-label="Employee import preview"
                                    tabIndex={0}
                                >
                                    <table className="import-preview-table">
                                        <thead>
                                            <tr>
                                                <th>Row</th>
                                                <th>Name</th>
                                                <th>Email</th>
                                                <th>Department</th>
                                                <th>Designation</th>
                                                <th>Salary</th>
                                                <th>Joining Date</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {rows.slice(0, 5).map(
                                                (row, index) => (
                                                    <tr key={index}>
                                                        <td>{row.rowNumber}</td>
                                                        <td>{row.name || "—"}</td>
                                                        <td>{row.email || "—"}</td>
                                                        <td>{row.department || "—"}</td>
                                                        <td>{row.designation || "—"}</td>
                                                        <td>{row.salary || "—"}</td>
                                                        <td>{row.joiningDate || "—"}</td>
                                                        <td>{row.status || "—"}</td>
                                                    </tr>
                                                )
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="import-options">
                                    <h6>Import settings</h6>

                                    <Form.Check
                                        type="radio"
                                        id="import-update-existing"
                                        name="import-mode"
                                        label="Update existing employees"
                                        checked={updateExisting}
                                        disabled={busy}
                                        onChange={() =>
                                            setUpdateExisting(true)
                                        }
                                    />

                                    <p>
                                        Employees with matching email
                                        addresses will be updated.
                                    </p>

                                    <Form.Check
                                        type="radio"
                                        id="import-skip-existing"
                                        name="import-mode"
                                        label="Skip existing employees"
                                        checked={!updateExisting}
                                        disabled={busy}
                                        onChange={() =>
                                            setUpdateExisting(false)
                                        }
                                    />

                                    <p>
                                        Only new employee records
                                        will be added.
                                    </p>
                                </div>

                                <div className="import-information">
                                    <FiAlertCircle />

                                    <span>
                                        Records will be validated during
                                        import. Invalid records will be
                                        rejected and reported. Existing
                                        employees not included in this
                                        file will remain unchanged.
                                    </span>
                                </div>
                            </>
                        )}
                    </>
                ) : (
                    /* Import result */
                    <div className="import-result">
                        <div className="import-result-heading">
                            <div className={
                                `import-result-icon ${
                                    result.failed > 0
                                        ? "has-errors"
                                        : ""
                                }`
                            }>
                                {result.failed > 0
                                    ? <FiAlertCircle />
                                    : <FiCheckCircle />}
                            </div>

                            <h4>
                                {result.failed === result.totalRecords
                                    ? "No records imported"
                                    : result.failed > 0
                                        ? "Import completed with errors"
                                        : "Import completed"}
                            </h4>

                            <p>
                                {result.totalRecords} employee records
                                processed.
                            </p>
                        </div>

                        <div className="import-result-grid">
                            <div className="import-result-card added">
                                <span>Added</span>
                                <strong>{result.added}</strong>
                            </div>

                            <div className="import-result-card updated">
                                <span>Updated</span>
                                <strong>{result.updated}</strong>
                            </div>

                            <div className="import-result-card skipped">
                                <span>Skipped</span>
                                <strong>{result.skipped}</strong>
                            </div>

                            <div className="import-result-card failed">
                                <span>Failed</span>
                                <strong>{result.failed}</strong>
                            </div>
                        </div>

                        {result.errors?.length > 0 && (
                            <div className="import-error-section">
                                <h6>Records requiring attention</h6>

                                <div
                                    className="import-preview-table-wrapper"
                                    role="region"
                                    aria-label="Import errors"
                                    tabIndex={0}
                                >
                                    <table className="import-preview-table">
                                        <thead>
                                            <tr>
                                                <th>Row</th>
                                                <th>Email</th>
                                                <th>Reason</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {result.errors.map(
                                                (item, index) => (
                                                    <tr key={index}>
                                                        <td>{item.rowNumber}</td>
                                                        <td>{item.email || "—"}</td>
                                                        <td>{item.message}</td>
                                                    </tr>
                                                )
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </Modal.Body>

            <Modal.Footer>
                {result ? (
                    <Button
                        className="employee-save-btn"
                        onClick={handleClose}
                    >
                        <FiCheckCircle className="me-2" />
                        Done
                    </Button>
                ) : (
                    <>
                        <Button
                            variant="outline-secondary"
                            onClick={handleClose}
                            disabled={busy}
                        >
                            Cancel
                        </Button>

                        <Button
                            className="employee-save-btn"
                            onClick={handleImport}
                            disabled={busy || rows.length === 0}
                        >
                            {importing ? (
                                <>
                                    <Spinner
                                        animation="border"
                                        size="sm"
                                        className="me-2"
                                    />
                                    Importing...
                                </>
                            ) : (
                                <>
                                    <FiUpload className="me-2" />
                                    Import {rows.length || ""} employees
                                </>
                            )}
                        </Button>
                    </>
                )}
            </Modal.Footer>
        </Modal>
    );
}
