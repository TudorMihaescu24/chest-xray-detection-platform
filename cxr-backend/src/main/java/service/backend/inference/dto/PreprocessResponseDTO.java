package service.backend.inference.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class PreprocessResponseDTO {

    private String image;
    private List<PythonClassification> classifications;
    private boolean toDetector;

    @Getter
    @Setter
    public static class PythonClassification {
        private int class_id;
        private float confidence;
    }
}
