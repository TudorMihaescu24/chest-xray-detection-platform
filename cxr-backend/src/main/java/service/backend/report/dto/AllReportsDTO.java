package service.backend.report.dto;

import lombok.Getter;
import lombok.Setter;
import service.backend.report.models.StatusReport;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
public class AllReportsDTO {
    private String reportId;
    private String patientFirstName;
    private String patientLastName;
    private StatusReport statusReport;
    private String modelName;
    private LocalDateTime createdAt;
}
