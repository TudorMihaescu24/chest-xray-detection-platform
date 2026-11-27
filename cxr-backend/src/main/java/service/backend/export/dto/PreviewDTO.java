package service.backend.export.dto;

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
public class PreviewDTO {
    private UUID reportId;
    private PatientDTO patient;
    private List<Classification> classifications;
    private List<Detection> detections;
    private String imageUrl;
    private String diagnostic;
    private LocalDateTime createdAt;
    private String medicFirstName;
    private String medicLastName;
    private String medicEmail;
    private String modelName;
}
