
package com.worksphere.backend.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.worksphere.backend.service.EmployeeExportService;

@RestController
@RequestMapping("/api/employees/export")
public class EmployeeExportController {

    private final EmployeeExportService employeeExportService;

    public EmployeeExportController(
            EmployeeExportService employeeExportService) {

        this.employeeExportService = employeeExportService;
    }

    @PostMapping("/excel")
    public ResponseEntity<byte[]> exportExcel(
            @RequestBody(required = false)
            List<Long> employeeIds) {

        byte[] file =
                employeeExportService.exportExcel(employeeIds);

        String filename =
                "WorkSphere_Employees_"
                + LocalDate.now()
                + ".xlsx";

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                ))
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment()
                                .filename(filename)
                                .build()
                                .toString()
                )
                .cacheControl(CacheControl.noStore())
                .contentLength(file.length)
                .body(file);
    }
}
