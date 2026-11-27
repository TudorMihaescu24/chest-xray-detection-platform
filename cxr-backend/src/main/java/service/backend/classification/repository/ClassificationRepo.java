package service.backend.classification.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import service.backend.classification.models.Classification;

public interface ClassificationRepo extends JpaRepository<Classification, Integer> {
}
