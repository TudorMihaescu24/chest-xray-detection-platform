package service.backend.report.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class UpdateDiagnosticDTO {
    private UUID reportId;
    private String content;
}
