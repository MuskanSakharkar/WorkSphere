import Papa from "papaparse";

const MAX_RECORDS = 5000;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const REQUIRED_HEADERS = [
    "name",
    "email",
    "department",
    "designation",
    "salary",
    "joiningdate",
    "status"
];

const normalizeHeader = (header) =>
    String(header)
        .trim()
        .toLowerCase()
        .replace(/[\s_-]+/g, "");

// Read CSV employee records
export const parseEmployeeCSV = (file) => {
    return new Promise((resolve, reject) => {
        if (!file) {
            reject(new Error("Please select a CSV file."));
            return;
        }

        if (!file.name.toLowerCase().endsWith(".csv")) {
            reject(new Error("Please select a valid CSV file."));
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            reject(new Error("File size cannot exceed 5 MB."));
            return;
        }

        Papa.parse(file, {
            header: false,
            skipEmptyLines: false,
            dynamicTyping: false,

            complete: (results) => {
                if (results.errors.length > 0) {
                    reject(new Error(
                        "Unable to read CSV. Please check the file format."
                    ));
                    return;
                }

                const data = results.data;

                if (!data.length) {
                    reject(new Error("The CSV file is empty."));
                    return;
                }

                const headers = data[0].map(normalizeHeader);

                const nonEmptyHeaders = headers.filter(Boolean);

                if (
                    new Set(nonEmptyHeaders).size !==
                    nonEmptyHeaders.length
                ) {
                    reject(new Error(
                        "The CSV file contains duplicate columns."
                    ));
                    return;
                }

                const missingHeaders = REQUIRED_HEADERS.filter(
                    (header) => !headers.includes(header)
                );

                if (missingHeaders.length > 0) {
                    reject(new Error(
                        `Missing required columns: ${missingHeaders.join(", ")}`
                    ));
                    return;
                }

                const columnIndex = Object.fromEntries(
                    headers.map((header, index) => [header, index])
                );

                const rows = [];

                for (let i = 1; i < data.length; i++) {
                    const row = data[i];

                    if (row.every(
                        (value) => String(value).trim() === ""
                    )) {
                        continue;
                    }

                    if (row.length !== headers.length) {
                        reject(new Error(
                            `Incorrect number of columns in record ${i + 1}.`
                        ));
                        return;
                    }

                    const getValue = (field) =>
                        String(row[columnIndex[field]] ?? "").trim();

                    rows.push({
                        rowNumber: i + 1,
                        name: getValue("name"),
                        email: getValue("email"),
                        department: getValue("department"),
                        designation: getValue("designation"),
                        salary: getValue("salary"),
                        joiningDate: getValue("joiningdate"),
                        status: getValue("status")
                    });

                    if (rows.length > MAX_RECORDS) {
                        reject(new Error(
                            "A maximum of 5000 records can be imported at once."
                        ));
                        return;
                    }
                }

                if (rows.length === 0) {
                    reject(new Error("No employee records found."));
                    return;
                }

                resolve(rows);
            },

            error: () => {
                reject(new Error("Unable to read the CSV file."));
            }
        });
    });
};

// Generate a filename with the current date
export const getExportFilename = (extension) => {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `WorkSphere_Employees_${year}-${month}-${day}.${extension}`;
};

// Download a generated file
export const downloadFile = (blob, filename) => {
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
};

// Export employee records to CSV
export const exportEmployeesCSV = (employees) => {
    const rows = employees.map((employee) => ({
        ID: employee.id,
        Name: employee.name,
        Email: employee.email,
        Department: employee.department,
        Designation: employee.designation,
        Salary: employee.salary,
        "Joining Date": employee.joiningDate,
        Status: employee.status
    }));

    const csv = Papa.unparse(rows, {
        columns: [
            "ID",
            "Name",
            "Email",
            "Department",
            "Designation",
            "Salary",
            "Joining Date",
            "Status"
        ],
        header: true,
        escapeFormulae: true
    });

    const blob = new Blob(
        ["\uFEFF", csv],
        { type: "text/csv;charset=utf-8;" }
    );

    downloadFile(blob, getExportFilename("csv"));
};

// Download a sample CSV import template
export const downloadCSVTemplate = () => {
    const csv = Papa.unparse([
        {
            Name: "Sample Employee",
            Email: "sample@example.com",
            Department: "IT",
            Designation: "Software Developer",
            Salary: 50000,
            "Joining Date": "2026-12-01",
            Status: "Active"
        }
    ], {
        escapeFormulae: true
    });

    const blob = new Blob(
        ["\uFEFF", csv],
        { type: "text/csv;charset=utf-8;" }
    );

    downloadFile(blob, "WorkSphere_Import_Template.csv");
};
