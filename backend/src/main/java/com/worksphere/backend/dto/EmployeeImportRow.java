package com.worksphere.backend.dto;

public record EmployeeImportRow(
        int rowNumber,
        String name,
        String email,
        String department,
        String designation,
        String salary,
        String joiningDate,
        String status
) {
}
