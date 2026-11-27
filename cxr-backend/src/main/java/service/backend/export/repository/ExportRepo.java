package service.backend.export.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import service.backend.export.models.Export;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ExportRepo extends JpaRepository<Export, Integer> {
    List<Export> findByMedicId(UUID medicId);
    List<Export> findByReportId(String reportId);
    Optional<Export> findByToken(String token);
}
