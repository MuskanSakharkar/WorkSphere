import api from "./axiosConfig";

// Read Excel file for preview
export const previewExcelImport = async (file) => {
    const formData = new FormData();

    formData.append("file", file);

    const response = await api.post(
        "/employees/import/excel",
        formData
    );

    return response.data;
};

// Import CSV or Excel employee records
export const importEmployeeRows = async (
    rows,
    updateExisting = true
) => {
    const response = await api.post(
        "/employees/import/raw",
        {
            rows,
            updateExisting
        }
    );

    return response.data;
};

// Download Excel employee records
export const exportEmployeesExcel = async (
    employeeIds = null
) => {
    const response = await api.post(
        "/employees/export/excel",
        employeeIds,
        {
            responseType: "blob"
        }
    );

    return response.data;
};
