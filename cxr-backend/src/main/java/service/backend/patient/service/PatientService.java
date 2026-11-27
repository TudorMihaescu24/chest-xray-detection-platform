package service.backend.patient.service;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.validation.annotation.Validated;
import service.backend.common.exceptions.NotFoundException;
import service.backend.patient.dto.PatientDTO;
import service.backend.patient.models.Patient;
import service.backend.patient.repository.PatientRepo;

import java.time.LocalDate;

@Service
@Validated
public class PatientService {

    @Autowired
    private PatientRepo patientRepo;

    public void validate(@Valid PatientDTO dto) {
    }

    public Patient findById(String id) {
        return patientRepo.findById(id)
                .orElseThrow(() -> new NotFoundException("Patient not found"));
    }

    public Patient createPatient(PatientDTO dto) {
        Patient patient = new Patient();
        patient.setFirstName(dto.getFirstName());
        patient.setLastName(dto.getLastName());
        patient.setEmail(dto.getEmail());
        patient.setGender(dto.getGender());
        if (dto.getDateOfBirth() != null && !dto.getDateOfBirth().isBlank()) {
            patient.setDateOfBirth(LocalDate.parse(dto.getDateOfBirth()));
        }
        return patientRepo.save(patient);
    }

    public Patient updatePatient(Patient existing, PatientDTO dto) {
        if (dto.getFirstName() != null) existing.setFirstName(dto.getFirstName());
        if (dto.getLastName() != null) existing.setLastName(dto.getLastName());
        if (dto.getEmail() != null) existing.setEmail(dto.getEmail());
        if (dto.getGender() != null) existing.setGender(dto.getGender());
        if (dto.getDateOfBirth() != null && !dto.getDateOfBirth().isBlank()) {
            existing.setDateOfBirth(LocalDate.parse(dto.getDateOfBirth()));
        }
        return patientRepo.save(existing);
    }

    public PatientDTO toDTO(Patient patient) {
        PatientDTO dto = new PatientDTO();
        dto.setId(patient.getId());
        dto.setFirstName(patient.getFirstName());
        dto.setLastName(patient.getLastName());
        dto.setEmail(patient.getEmail());
        dto.setGender(patient.getGender());
        LocalDate dob = patient.getDateOfBirth();
        dto.setDateOfBirth(dob != null ? dob.toString() : null);
        return dto;
    }
}
