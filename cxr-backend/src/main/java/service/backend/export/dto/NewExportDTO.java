package service.backend.export.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class NewExportDTO {
    private String reportId;
    private LocalDateTime availableUntil;
}
