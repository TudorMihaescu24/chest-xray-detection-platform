package service.backend.report.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import service.backend.report.models.Report;

import java.util.List;
import java.util.UUID;

public interface ReportRepo extends JpaRepository<Report, UUID> {
    List<Report> findByMedicId(UUID medicId);
}
