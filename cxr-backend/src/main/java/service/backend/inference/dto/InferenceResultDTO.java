package service.backend.inference.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class InferenceResultDTO {
    public UUID reportId;
}
