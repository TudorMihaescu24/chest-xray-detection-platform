package service.backend.report.dto;

import lombok.Getter;
import lombok.Setter;
import service.backend.detection.models.Detection;

import java.util.List;
import java.util.UUID;

@Getter
@Setter
public class UpdateDetectionsDTO {
    private UUID reportID;
    private List<Detection> detections;
}
