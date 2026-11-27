package service.backend.affection.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import service.backend.affection.models.Affection;

public interface AffectionRepo extends JpaRepository<Affection, Integer> {
}
