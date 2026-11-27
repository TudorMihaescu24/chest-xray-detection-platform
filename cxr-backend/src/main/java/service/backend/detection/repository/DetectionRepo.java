package service.backend.detection.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import service.backend.detection.models.Detection;

public interface DetectionRepo extends JpaRepository<Detection, Integer> {
}
