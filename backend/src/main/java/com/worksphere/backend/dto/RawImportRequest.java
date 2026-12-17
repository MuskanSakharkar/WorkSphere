package com.worksphere.backend.dto;

import java.util.List;

public record RawImportRequest(
        List<EmployeeImportRow> rows,
        boolean updateExisting
) {
}
