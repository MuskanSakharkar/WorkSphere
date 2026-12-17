package com.worksphere.backend.dto;

import java.util.List;

public record ImportResult(
        int totalRecords,
        int added,
        int updated,
        int skipped,
        int failed,
        List<ImportError> errors
) {
}
