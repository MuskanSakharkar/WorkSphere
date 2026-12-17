package com.worksphere.backend.service;

import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.DateUtil;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.apache.poi.ss.util.NumberToTextConverter;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.worksphere.backend.dto.EmployeeImportRow;

@Service
public class EmployeeExcelService {

    private static final int MAX_RECORDS = 5000;

    private static final long MAX_FILE_SIZE =
            5 * 1024 * 1024;

    private static final List<String> REQUIRED_HEADERS =
            List.of(
                    "name",
                    "email",
                    "department",
                    "designation",
                    "salary",
                    "joiningdate",
                    "status"
            );

    public List<EmployeeImportRow> readExcel(
            MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw badRequest("Please select an Excel file.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw badRequest(
                    "File size cannot exceed 5 MB.");
        }

        String filename = file.getOriginalFilename();

        if (filename == null) {
            throw badRequest("Invalid file name.");
        }

        filename = filename.toLowerCase(Locale.ROOT);

        if (!filename.endsWith(".xlsx")
                && !filename.endsWith(".xls")) {

            throw badRequest(
                    "Only XLSX and XLS files are supported.");
        }

        List<EmployeeImportRow> records =
                new ArrayList<>();

        DataFormatter formatter =
                new DataFormatter(Locale.ROOT);

        try (Workbook workbook =
                WorkbookFactory.create(file.getInputStream())) {

            if (workbook.getNumberOfSheets() == 0) {
                throw badRequest(
                        "The Excel file contains no sheets.");
            }

            Sheet sheet = workbook.getSheetAt(0);

            Row headerRow = sheet.getRow(0);

            if (headerRow == null) {
                throw badRequest(
                        "The Excel file has no header row.");
            }

            Map<String, Integer> headers =
                    new HashMap<>();

            for (Cell cell : headerRow) {

                String header = formatter
                        .formatCellValue(cell)
                        .trim()
                        .toLowerCase(Locale.ROOT)
                        .replaceAll("[\\s_-]+", "");

                if (!header.isEmpty()) {

                    if (headers.containsKey(header)) {
                        throw badRequest(
                                "Duplicate column: " + header);
                    }

                    headers.put(
                            header,
                            cell.getColumnIndex());
                }
            }

            for (String required : REQUIRED_HEADERS) {

                if (!headers.containsKey(required)) {
                    throw badRequest(
                            "Missing required column: "
                            + required);
                }
            }

            for (Row row : sheet) {

                if (row.getRowNum() == 0
                        || isEmptyRow(row, formatter)) {
                    continue;
                }

                if (records.size() >= MAX_RECORDS) {
                    throw badRequest(
                            "A maximum of 5000 records "
                            + "can be imported at once.");
                }

                records.add(new EmployeeImportRow(
                        row.getRowNum() + 1,

                        readCell(row, headers.get("name"),
                                formatter),

                        readCell(row, headers.get("email"),
                                formatter),

                        readCell(row, headers.get("department"),
                                formatter),

                        readCell(row, headers.get("designation"),
                                formatter),

                        readSalary(row, headers.get("salary"),
                                formatter),

                        readDate(row, headers.get("joiningdate"),
                                formatter),

                        readCell(row, headers.get("status"),
                                formatter)
                ));
            }

            if (records.isEmpty()) {
                throw badRequest(
                        "No employee records found.");
            }

            return records;

        } catch (ResponseStatusException exception) {

            throw exception;

        } catch (IOException | RuntimeException exception) {

            throw badRequest(
                    "Unable to read the Excel file. "
                    + "Please check its format.");
        }
    }

    private String readCell(
            Row row,
            int column,
            DataFormatter formatter) {

        Cell cell = row.getCell(column);

        if (cell == null) {
            return "";
        }

        if (cell.getCellType() == CellType.FORMULA) {
            throw badRequest(
                    "Formulas are not supported in row "
                    + (row.getRowNum() + 1));
        }

        return formatter.formatCellValue(cell).trim();
    }

    private String readSalary(
            Row row,
            int column,
            DataFormatter formatter) {

        Cell cell = row.getCell(column);

        if (cell != null
                && cell.getCellType() == CellType.NUMERIC) {

            return NumberToTextConverter.toText(
                    cell.getNumericCellValue());
        }

        return readCell(row, column, formatter);
    }

    private String readDate(
            Row row,
            int column,
            DataFormatter formatter) {

        Cell cell = row.getCell(column);

        if (cell != null
                && cell.getCellType() == CellType.NUMERIC
                && DateUtil.isCellDateFormatted(cell)) {

            return cell.getLocalDateTimeCellValue()
                    .toLocalDate()
                    .toString();
        }

        return readCell(row, column, formatter);
    }

    private boolean isEmptyRow(
            Row row,
            DataFormatter formatter) {

        for (Cell cell : row) {

            if (!formatter.formatCellValue(cell)
                    .trim().isEmpty()) {
                return false;
            }
        }

        return true;
    }

    private ResponseStatusException badRequest(
            String message) {

        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                message);
    }
}
