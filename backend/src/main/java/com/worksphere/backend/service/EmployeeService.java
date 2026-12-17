package com.worksphere.backend.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.worksphere.backend.entity.Employee;
import com.worksphere.backend.repository.EmployeeRepository;
import com.worksphere.backend.validation.EmployeeValidator;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final EmployeeValidator employeeValidator;

    public EmployeeService(
            EmployeeRepository employeeRepository,
            EmployeeValidator employeeValidator) {

        this.employeeRepository = employeeRepository;
        this.employeeValidator = employeeValidator;
    }

    // Get all employees
    public List<Employee> getAllEmployees() {

        return employeeRepository.findAll();
    }

    // Get employee by ID
    public Employee getEmployeeById(Long id) {

        return employeeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Employee not found."
                ));
    }

    // Add employee
    @Transactional
    public Employee addEmployee(Employee employee) {

        validateEmployee(employee);

        if (employeeRepository.existsByEmailIgnoreCase(
                employee.getEmail())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An employee with this email already exists."
            );
        }

        employee.setId(null);

        return employeeRepository.save(employee);
    }

    // Update employee
    @Transactional
    public Employee updateEmployee(
            Long id, Employee employee) {

        Employee existingEmployee = getEmployeeById(id);

        validateEmployee(employee);

        if (!existingEmployee.getEmail().equalsIgnoreCase(
                employee.getEmail())
                && employeeRepository.existsByEmailIgnoreCase(
                        employee.getEmail())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An employee with this email already exists."
            );
        }

        existingEmployee.setName(employee.getName());
        existingEmployee.setEmail(employee.getEmail());
        existingEmployee.setDepartment(employee.getDepartment());
        existingEmployee.setDesignation(employee.getDesignation());
        existingEmployee.setSalary(employee.getSalary());
        existingEmployee.setJoiningDate(employee.getJoiningDate());
        existingEmployee.setStatus(employee.getStatus());

        return employeeRepository.save(existingEmployee);
    }

    // Delete employee
    @Transactional
    public void deleteEmployee(Long id) {

        Employee employee = getEmployeeById(id);

        employeeRepository.delete(employee);
    }

    // Validate and standardize employee details
    private void validateEmployee(Employee employee) {

        List<String> errors =
                employeeValidator.validate(employee);

        if (!errors.isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    String.join(" ", errors)
            );
        }

        employeeValidator.normalize(employee);
    }
}
