package com.worksphere.backend.validation;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

import org.springframework.stereotype.Component;

import com.worksphere.backend.entity.Employee;

@Component
public class EmployeeValidator {

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private static final BigDecimal MAX_SALARY =
            new BigDecimal("9999999999.99");

    public List<String> validate(Employee employee) {

        List<String> errors = new ArrayList<>();

        if (employee == null) {
            errors.add("Employee details are required.");
            return errors;
        }

        // Employee name
        if (isBlank(employee.getName())) {
            errors.add("Employee name is required.");
        } else if (employee.getName().trim().length() > 150) {
            errors.add("Employee name cannot exceed 150 characters.");
        }

        // Email address
        if (isBlank(employee.getEmail())) {
            errors.add("Email address is required.");
        } else if (employee.getEmail().trim().length() > 254
                || !EMAIL_PATTERN.matcher(
                        employee.getEmail().trim()).matches()) {
            errors.add("Invalid email address.");
        }

        // Department
        if (isBlank(employee.getDepartment())) {
            errors.add("Department is required.");
        } else if (employee.getDepartment().trim().length() > 100) {
            errors.add("Department cannot exceed 100 characters.");
        }

        // Designation
        if (isBlank(employee.getDesignation())) {
            errors.add("Designation is required.");
        } else if (employee.getDesignation().trim().length() > 150) {
            errors.add("Designation cannot exceed 150 characters.");
        }

        // Salary
        if (employee.getSalary() == null) {
            errors.add("Salary is required.");
        } else if (employee.getSalary().signum() < 0) {
            errors.add("Salary cannot be negative.");
        } else if (employee.getSalary().compareTo(MAX_SALARY) > 0) {
            errors.add("Salary exceeds the permitted limit.");
        } else if (employee.getSalary()
                .stripTrailingZeros().scale() > 2) {
            errors.add("Salary cannot exceed two decimal places.");
        }

        // Joining date
        if (employee.getJoiningDate() == null) {
            errors.add("Joining date is required.");
        }

        // Employee status
        if (isBlank(employee.getStatus())) {
            errors.add("Employee status is required.");
        } else if (
                !employee.getStatus().trim().equalsIgnoreCase("Active")
                && !employee.getStatus().trim().equalsIgnoreCase("Inactive")
        ) {
            errors.add("Status must be Active or Inactive.");
        }

        return errors;
    }

    public void normalize(Employee employee) {

        employee.setName(employee.getName().trim());

        employee.setEmail(
                employee.getEmail().trim().toLowerCase(Locale.ROOT)
        );

        employee.setDepartment(
                employee.getDepartment().trim()
        );

        employee.setDesignation(
                employee.getDesignation().trim()
        );

        employee.setStatus(
                employee.getStatus().trim().equalsIgnoreCase("Active")
                        ? "Active"
                        : "Inactive"
        );
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
