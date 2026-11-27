package service.backend.detection.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import service.backend.detection.models.Detection;
import service.backend.detection.repository.DetectionRepo;
import service.backend.report.models.Report;

import java.util.List;

@Service
public class DetectionService {

    @Autowired
    private DetectionRepo detectionRepo;

    public void saveAll(List<Detection> detections, Report report) {
        detections.forEach(d -> {
            d.setReport(report);
            report.getDetections().add(d);
        });
        detectionRepo.saveAll(detections);
    }
}
