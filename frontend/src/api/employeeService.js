import api from "./axiosConfig";

// Get all employees
export const getAllEmployees = async () => {
    const response = await api.get("/employees");
    return response.data;
};

// Get employee by ID
export const getEmployeeById = async (id) => {
    const response = await api.get(`/employees/${id}`);
    return response.data;
};

// Add a new employee
export const addEmployee = async (employeeData) => {
    const response = await api.post("/employees", employeeData);
    return response.data;
};

// Update an existing employee
export const updateEmployee = async (id, employeeData) => {
    const response = await api.put(`/employees/${id}`, employeeData);
    return response.data;
};

// Delete an employee
export const deleteEmployee = async (id) => {
    await api.delete(`/employees/${id}`);
};