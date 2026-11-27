package service.backend.inference.dto;

import lombok.Getter;
import lombok.Setter;
import org.springframework.web.multipart.MultipartFile;
import service.backend.patient.dto.PatientDTO;

@Getter
@Setter
public class InferenceDTO {
    public PatientDTO patient;
    public MultipartFile image;
    public String model;
}
