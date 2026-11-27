package service.backend.inference.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class InferenceRequestDTO {
    private String image;
    private String model;
}
