package com.worksphere.backend.controller;

import java.util.List;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.worksphere.backend.dto.EmployeeImportRow;
import com.worksphere.backend.dto.ImportRequest;
import com.worksphere.backend.dto.ImportResult;
import com.worksphere.backend.dto.RawImportRequest;
import com.worksphere.backend.service.EmployeeExcelService;
import com.worksphere.backend.service.EmployeeImportService;

@RestController
@RequestMapping("/api/employees/import")
public class EmployeeImportController {

    private final EmployeeImportService employeeImportService;
    private final EmployeeExcelService employeeExcelService;

    public EmployeeImportController(
            EmployeeImportService employeeImportService,
            EmployeeExcelService employeeExcelService) {

        this.employeeImportService = employeeImportService;
        this.employeeExcelService = employeeExcelService;
    }

    // Import employee records
    @PostMapping
    public ResponseEntity<ImportResult> importEmployees(
            @RequestBody ImportRequest request) {

        return ResponseEntity.ok(
                employeeImportService.importEmployees(request)
        );
    }

    // Read Excel file for preview
    @PostMapping(
            value = "/excel",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<List<EmployeeImportRow>> readExcel(
            @RequestParam("file") MultipartFile file) {

        return ResponseEntity.ok(
                employeeExcelService.readExcel(file)
        );
    }

    // Import raw CSV or Excel records
    @PostMapping("/raw")
    public ResponseEntity<ImportResult> importRawEmployees(
            @RequestBody RawImportRequest request) {

        return ResponseEntity.ok(
                employeeImportService.importRawEmployees(request)
        );
    }
}
