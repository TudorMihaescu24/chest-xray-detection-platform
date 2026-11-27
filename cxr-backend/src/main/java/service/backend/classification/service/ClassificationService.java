package service.backend.classification.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import service.backend.classification.models.Classification;
import service.backend.classification.repository.ClassificationRepo;
import service.backend.report.models.Report;

import java.util.List;

@Service
public class ClassificationService {

    @Autowired
    private ClassificationRepo classificationRepo;

    public void saveAll(List<Classification> classifications, Report report) {
        classifications.forEach(c -> {
            c.setReport(report);
            report.getClassifications().add(c);
        });
        classificationRepo.saveAll(classifications);
    }
}
