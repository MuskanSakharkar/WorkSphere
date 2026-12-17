import { useState } from "react";
import { Dropdown, Spinner } from "react-bootstrap";

import {
    FiDownload,
    FiChevronDown,
    FiFileText,
    FiGrid,
    FiCheck
} from "react-icons/fi";

import {
    exportEmployeesExcel
} from "../api/employeeFileService";

import {
    exportEmployeesCSV,
    downloadFile,
    getExportFilename
} from "../utils/employeeFileUtils";

import {
    exportEmployeesPDF
} from "../utils/employeePdfUtils";

export default function EmployeeExportDropdown({
    employees = [],
    filteredEmployees = [],
    disabled = false,
    onSuccess,
    onError
}) {
    const [scope, setScope] = useState("all");
    const [exporting, setExporting] = useState(false);

    const selectedEmployees =
        scope === "filtered"
            ? filteredEmployees
            : employees;

    const handleExport = async (format) => {
        if (exporting || disabled) return;

        if (selectedEmployees.length === 0) {
            onError?.("No employee records available to export.");
            return;
        }

        setExporting(true);

        try {
            if (format === "excel") {

                const employeeIds = selectedEmployees.map(
                    (employee) => employee.id
                );

                const blob = await exportEmployeesExcel(
                    employeeIds
                );

                downloadFile(
                    blob,
                    getExportFilename("xlsx")
                );

            } else if (format === "csv") {

                exportEmployeesCSV(selectedEmployees);

            } else if (format === "pdf") {

                exportEmployeesPDF(
                    selectedEmployees,
                    scope === "filtered"
                        ? "Filtered employees"
                        : "All employees"
                );
            }

            onSuccess?.(
                `${format.toUpperCase()} export generated successfully.`
            );

        } catch (err) {

            onError?.(
                err.response?.status === 401
                    ? "Your session has expired. Please sign in again."
                    : "Unable to export employee records. Please try again."
            );

        } finally {
            setExporting(false);
        }
    };

    return (
        <Dropdown
            align="end"
            className="employee-export-dropdown"
            autoClose="outside"
        >
            <Dropdown.Toggle
                variant="outline-secondary"
                className="employee-export-btn"
                disabled={
                    disabled ||
                    exporting ||
                    employees.length === 0
                }
            >
                {exporting ? (
                    <>
                        <Spinner
                            animation="border"
                            size="sm"
                        />
                        <span>Exporting...</span>
                    </>
                ) : (
                    <>
                        <FiDownload />
                        <span>Export</span>
                        <FiChevronDown
                            className="export-chevron"
                        />
                    </>
                )}
            </Dropdown.Toggle>

            <Dropdown.Menu className="employee-export-menu">

                <Dropdown.Header>
                    EXPORT SCOPE
                </Dropdown.Header>

                <Dropdown.Item
                    as="button"
                    className="export-scope-item"
                    disabled={exporting}
                    onClick={() => setScope("all")}
                >
                    <div className="export-scope-text">
                        <span>All employees</span>
                        <small>
                            {employees.length} records
                        </small>
                    </div>

                    {scope === "all" && (
                        <FiCheck className="export-scope-check" />
                    )}
                </Dropdown.Item>

                <Dropdown.Item
                    as="button"
                    className="export-scope-item"
                    disabled={exporting}
                    onClick={() => setScope("filtered")}
                >
                    <div className="export-scope-text">
                        <span>Filtered employees</span>
                        <small>
                            {filteredEmployees.length} records
                        </small>
                    </div>

                    {scope === "filtered" && (
                        <FiCheck className="export-scope-check" />
                    )}
                </Dropdown.Item>

                <Dropdown.Divider />

                <Dropdown.Header>
                    FILE FORMAT
                </Dropdown.Header>

                <Dropdown.Item
                    as="button"
                    className="export-format-item"
                    disabled={
                        exporting ||
                        selectedEmployees.length === 0
                    }
                    onClick={() => handleExport("pdf")}
                >
                    <div className="export-format-icon pdf">
                        <FiFileText />
                    </div>

                    <div className="export-format-text">
                        <strong>Export as PDF</strong>
                        <small>Formatted employee report</small>
                    </div>

                    <span className="export-extension">
                        .pdf
                    </span>
                </Dropdown.Item>

                <Dropdown.Item
                    as="button"
                    className="export-format-item"
                    disabled={
                        exporting ||
                        selectedEmployees.length === 0
                    }
                    onClick={() => handleExport("excel")}
                >
                    <div className="export-format-icon excel">
                        <FiGrid />
                    </div>

                    <div className="export-format-text">
                        <strong>Export as Excel</strong>
                        <small>Formatted spreadsheet</small>
                    </div>

                    <span className="export-extension">
                        .xlsx
                    </span>
                </Dropdown.Item>

                <Dropdown.Item
                    as="button"
                    className="export-format-item"
                    disabled={
                        exporting ||
                        selectedEmployees.length === 0
                    }
                    onClick={() => handleExport("csv")}
                >
                    <div className="export-format-icon csv">
                        <FiFileText />
                    </div>

                    <div className="export-format-text">
                        <strong>Export as CSV</strong>
                        <small>Comma-separated values</small>
                    </div>

                    <span className="export-extension">
                        .csv
                    </span>
                </Dropdown.Item>

            </Dropdown.Menu>
        </Dropdown>
    );
}
