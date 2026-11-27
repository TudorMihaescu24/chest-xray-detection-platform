package service.backend.diagnostic.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import service.backend.diagnostic.models.Diagnostic;

public interface DiagnosticRepo extends JpaRepository<Diagnostic, Integer> {
}
