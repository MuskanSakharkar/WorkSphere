package com.worksphere.backend.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.worksphere.backend.dto.EmployeeImportRow;
import com.worksphere.backend.dto.ImportError;
import com.worksphere.backend.dto.ImportRequest;
import com.worksphere.backend.dto.ImportResult;
import com.worksphere.backend.dto.RawImportRequest;
import com.worksphere.backend.entity.Employee;
import com.worksphere.backend.repository.EmployeeRepository;
import com.worksphere.backend.validation.EmployeeValidator;

@Service
public class EmployeeImportService {

    private static final int MAX_RECORDS = 5000;

    private final EmployeeRepository employeeRepository;
    private final EmployeeService employeeService;
    private final EmployeeValidator employeeValidator;

    public EmployeeImportService(
            EmployeeRepository employeeRepository,
            EmployeeService employeeService,
            EmployeeValidator employeeValidator) {

        this.employeeRepository = employeeRepository;
        this.employeeService = employeeService;
        this.employeeValidator = employeeValidator;
    }

    // Import employee records
    public ImportResult importEmployees(ImportRequest request) {

        if (request == null
                || request.getEmployees() == null
                || request.getEmployees().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No employee records provided."
            );
        }

        List<Employee> employees = request.getEmployees();

        if (employees.size() > MAX_RECORDS) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A maximum of 5000 records can be imported at once."
            );
        }

        int added = 0;
        int updated = 0;
        int skipped = 0;
        int failed = 0;

        List<ImportError> errors = new ArrayList<>();

        Set<String> processedEmails = new HashSet<>();

        for (int i = 0; i < employees.size(); i++) {

            Employee employee = employees.get(i);

            // Header occupies the first row
            int rowNumber = i + 2;

            String email = employee != null
                    ? employee.getEmail()
                    : "";

            // Validate employee details
            List<String> validationErrors =
                    employeeValidator.validate(employee);

            if (!validationErrors.isEmpty()) {

                failed++;

                errors.add(new ImportError(
                        rowNumber,
                        email,
                        String.join(" ", validationErrors)
                ));

                continue;
            }

            // Standardize employee details
            employeeValidator.normalize(employee);

            email = employee.getEmail();

            // Detect duplicate emails within the uploaded file
            if (!processedEmails.add(email)) {

                failed++;

                errors.add(new ImportError(
                        rowNumber,
                        email,
                        "Duplicate email in the imported records."
                ));

                continue;
            }

            try {

                Optional<Employee> existingEmployee =
                        employeeRepository.findByEmailIgnoreCase(email);

                if (existingEmployee.isPresent()) {

                    if (request.isUpdateExisting()) {

                        employeeService.updateEmployee(
                                existingEmployee.get().getId(),
                                employee
                        );

                        updated++;

                    } else {

                        skipped++;
                    }

                } else {

                    employeeService.addEmployee(employee);

                    added++;
                }

            } catch (ResponseStatusException exception) {

                failed++;

                errors.add(new ImportError(
                        rowNumber,
                        email,
                        exception.getReason() != null
                                ? exception.getReason()
                                : "Unable to save employee."
                ));

            } catch (RuntimeException exception) {

                failed++;

                errors.add(new ImportError(
                        rowNumber,
                        email,
                        "Unable to save employee to the database."
                ));
            }
        }

        return new ImportResult(
                employees.size(),
                added,
                updated,
                skipped,
                failed,
                errors
        );
    }

    // Import raw records extracted from CSV or Excel
    public ImportResult importRawEmployees(
            RawImportRequest request) {

        if (request == null
                || request.rows() == null
                || request.rows().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No employee records provided."
            );
        }

        if (request.rows().size() > MAX_RECORDS) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A maximum of 5000 records can be imported at once."
            );
        }

        List<Employee> validEmployees = new ArrayList<>();
        List<Integer> originalRowNumbers = new ArrayList<>();
        List<ImportError> errors = new ArrayList<>();

        for (EmployeeImportRow row : request.rows()) {

            if (row == null) {

                errors.add(new ImportError(
                        0,
                        "",
                        "Invalid employee row."
                ));

                continue;
            }

            List<String> rowErrors = new ArrayList<>();

            Employee employee = new Employee();

            employee.setName(row.name());
            employee.setEmail(row.email());
            employee.setDepartment(row.department());
            employee.setDesignation(row.designation());
            employee.setStatus(row.status());

            // Convert salary
            try {

                if (row.salary() == null
                        || row.salary().isBlank()) {

                    rowErrors.add("Salary is required.");

                } else {

                    employee.setSalary(
                            new BigDecimal(row.salary().trim())
                    );
                }

            } catch (NumberFormatException exception) {

                rowErrors.add("Invalid salary amount.");
            }

            // Convert joining date
            try {

                if (row.joiningDate() == null
                        || row.joiningDate().isBlank()) {

                    rowErrors.add("Joining date is required.");

                } else {

                    employee.setJoiningDate(
                            LocalDate.parse(
                                    row.joiningDate().trim())
                    );
                }

            } catch (DateTimeParseException exception) {

                rowErrors.add(
                        "Invalid joining date. Use YYYY-MM-DD."
                );
            }

            // Reject records containing conversion errors
            if (!rowErrors.isEmpty()) {

                errors.add(new ImportError(
                        row.rowNumber(),
                        row.email(),
                        String.join(" ", rowErrors)
                ));

                continue;
            }

            validEmployees.add(employee);
            originalRowNumbers.add(row.rowNumber());
        }

        int added = 0;
        int updated = 0;
        int skipped = 0;

        // Process successfully converted records
        if (!validEmployees.isEmpty()) {

            ImportRequest importRequest = new ImportRequest();

            importRequest.setEmployees(validEmployees);

            importRequest.setUpdateExisting(
                    request.updateExisting());

            ImportResult result =
                    importEmployees(importRequest);

            added = result.added();
            updated = result.updated();
            skipped = result.skipped();

            // Restore original spreadsheet row numbers
            for (ImportError error : result.errors()) {

                int index = error.rowNumber() - 2;

                errors.add(new ImportError(
                        originalRowNumbers.get(index),
                        error.email(),
                        error.message()
                ));
            }
        }

        // Sort errors according to original row numbers
        errors.sort(
                Comparator.comparingInt(
                        ImportError::rowNumber)
        );

        return new ImportResult(
                request.rows().size(),
                added,
                updated,
                skipped,
                errors.size(),
                errors
        );
    }
}
