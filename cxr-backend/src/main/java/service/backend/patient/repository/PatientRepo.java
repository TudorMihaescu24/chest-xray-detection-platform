package service.backend.patient.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import service.backend.patient.models.Patient;

public interface PatientRepo extends JpaRepository<Patient, String> {
    boolean existsByEmail(String email);
}
