package service.backend.detection.dto;
import lombok.Getter;
import lombok.Setter;
import service.backend.detection.models.Detection;

import java.util.List;


@Getter
@Setter
public class DetectionDTO {
    public List<Detection> detections;
}
