package service.backend.classification.dto;

import lombok.Getter;
import lombok.Setter;
import service.backend.classification.models.Classification;

import java.util.List;


@Getter
@Setter
public class ClassificationDTO {
    public List<Classification> classifications;
}
