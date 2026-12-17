
package com.worksphere.backend.service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.worksphere.backend.entity.Employee;
import com.worksphere.backend.repository.EmployeeRepository;

@Service
public class EmployeeExportService {

    private final EmployeeRepository employeeRepository;

    private static final String[] HEADERS = {
            "ID",
            "Name",
            "Email",
            "Department",
            "Designation",
            "Salary",
            "Joining Date",
            "Status"
    };

    public EmployeeExportService(
            EmployeeRepository employeeRepository) {

        this.employeeRepository = employeeRepository;
    }

    public byte[] exportExcel(List<Long> employeeIds) {

        List<Employee> employees =
                employeeIds == null
                ? employeeRepository.findAll()
                : employeeRepository.findAllById(employeeIds);

        employees.sort(
                java.util.Comparator.comparing(
                        Employee::getId)
        );

        try (Workbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream output =
                     new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("Employees");

            // Create header style
            CellStyle headerStyle = workbook.createCellStyle();

            headerStyle.setFillForegroundColor(
                    IndexedColors.DARK_BLUE.getIndex());

            headerStyle.setFillPattern(
                    FillPatternType.SOLID_FOREGROUND);

            headerStyle.setAlignment(
                    HorizontalAlignment.CENTER);

            headerStyle.setVerticalAlignment(
                    VerticalAlignment.CENTER);

            Font headerFont = workbook.createFont();

            headerFont.setBold(true);
            headerFont.setColor(
                    IndexedColors.WHITE.getIndex());

            headerStyle.setFont(headerFont);

            // Create salary style
            CellStyle salaryStyle = workbook.createCellStyle();

            salaryStyle.setDataFormat(
                    workbook.createDataFormat()
                            .getFormat("#,##0.00"));

            // Create date style
            CellStyle dateStyle = workbook.createCellStyle();

            dateStyle.setDataFormat(
                    workbook.createDataFormat()
                            .getFormat("yyyy-mm-dd"));

            // Create header row
            Row headerRow = sheet.createRow(0);

            headerRow.setHeightInPoints(28);

            for (int i = 0; i < HEADERS.length; i++) {

                Cell cell = headerRow.createCell(i);

                cell.setCellValue(HEADERS[i]);
                cell.setCellStyle(headerStyle);
            }

            // Add employee records
            int rowNumber = 1;

            for (Employee employee : employees) {

                Row row = sheet.createRow(rowNumber++);

                row.createCell(0)
                        .setCellValue(employee.getId().toString());

                row.createCell(1)
                        .setCellValue(employee.getName());

                row.createCell(2)
                        .setCellValue(employee.getEmail());

                row.createCell(3)
                        .setCellValue(employee.getDepartment());

                row.createCell(4)
                        .setCellValue(employee.getDesignation());

                Cell salaryCell = row.createCell(5);

                salaryCell.setCellValue(
                        employee.getSalary().doubleValue());

                salaryCell.setCellStyle(salaryStyle);

                Cell dateCell = row.createCell(6);

                dateCell.setCellValue(
                        employee.getJoiningDate());

                dateCell.setCellStyle(dateStyle);

                row.createCell(7)
                        .setCellValue(employee.getStatus());
            }

            // Freeze header row
            sheet.createFreezePane(0, 1);

            // Enable Excel filters
            sheet.setAutoFilter(
                    new org.apache.poi.ss.util.CellRangeAddress(
                            0,
                            rowNumber - 1,
                            0,
                            HEADERS.length - 1
                    )
            );

            // Adjust column widths
            for (int i = 0; i < HEADERS.length; i++) {

                sheet.autoSizeColumn(i);

                sheet.setColumnWidth(
                        i,
                        Math.min(
                                sheet.getColumnWidth(i) + 1024,
                                15000
                        )
                );
            }

            workbook.write(output);

            return output.toByteArray();

        } catch (IOException exception) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to generate Excel file."
            );
        }
    }
}

