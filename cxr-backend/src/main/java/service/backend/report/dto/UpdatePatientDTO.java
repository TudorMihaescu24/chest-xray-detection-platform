package service.backend.report.dto;


import lombok.Getter;
import lombok.Setter;
import service.backend.patient.dto.PatientDTO;

import java.util.UUID;

@Getter
@Setter
public class UpdatePatientDTO {
    private UUID reportID;
    private PatientDTO patient;
}
