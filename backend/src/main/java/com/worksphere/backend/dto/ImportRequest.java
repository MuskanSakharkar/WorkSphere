package com.worksphere.backend.dto;

import java.util.List;

import com.worksphere.backend.entity.Employee;

public class ImportRequest {

    private List<Employee> employees;

    private boolean updateExisting = true;

    public ImportRequest() {
    }

    public List<Employee> getEmployees() {
        return employees;
    }

    public void setEmployees(List<Employee> employees) {
        this.employees = employees;
    }

    public boolean isUpdateExisting() {
        return updateExisting;
    }

    public void setUpdateExisting(boolean updateExisting) {
        this.updateExisting = updateExisting;
    }
}
