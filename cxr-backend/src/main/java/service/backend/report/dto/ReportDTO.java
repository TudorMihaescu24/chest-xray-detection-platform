package service.backend.report.dto;

import lombok.Getter;
import lombok.Setter;
import service.backend.classification.models.Classification;
import service.backend.detection.models.Detection;
import service.backend.patient.dto.PatientDTO;
import service.backend.report.models.StatusReport;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
public class ReportDTO {
    private UUID reportId;
    private PatientDTO patient;
    private List<Classification> classifications;
    private List<Detection> detections;
    private String imageUrl;
    private String diagnostic;
    private StatusReport status;
    private String modelName;
    private LocalDateTime createdAt;
}
