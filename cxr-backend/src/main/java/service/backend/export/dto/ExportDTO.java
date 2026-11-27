package service.backend.export.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
public class ExportDTO {
    private Integer id;
    private String token;
    private String patientFirstName;
    private String patientLastName;
    private String reportId;
    private UUID medicId;
    private LocalDateTime createdAt;
    private LocalDateTime availableUntil;
}
