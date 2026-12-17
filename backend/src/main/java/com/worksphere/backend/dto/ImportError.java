package com.worksphere.backend.dto;

public record ImportError(
        int rowNumber,
        String email,
        String message
) {
}
