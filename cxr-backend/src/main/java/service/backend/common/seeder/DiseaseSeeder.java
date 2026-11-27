package service.backend.common.seeder;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import service.backend.affection.models.Affection;
import service.backend.affection.repository.AffectionRepo;

import java.util.List;

@Component
public class DiseaseSeeder implements ApplicationRunner {

    @Autowired
    private AffectionRepo affectionRepo;

    private static final List<String> NAMES = List.of(
            "Aortic Enlargement",
            "Cardiomegaly",
            "Lung Opacity",
            "Interstitial Disease",
            "Pleural Abnormalities",
            "Focal Lesions",
            "Pneumothorax",
            "Other lesion",
            "No Finding"
    );

    private static final List<String> COLORS = List.of(
            "var(--p-orange-500)",
            "var(--p-red-500)",
            "var(--p-blue-500)",
            "var(--p-purple-500)",
            "var(--p-cyan-500)",
            "var(--p-yellow-500)",
            "var(--p-pink-500)",
            "var(--p-slate-500)",
            "var(--p-green-500)"
    );

    @Override
    public void run(ApplicationArguments args) {
        if (affectionRepo.count() > 0) return;

        List<Affection> diseases = new java.util.ArrayList<>();
        for (int i = 0; i < NAMES.size(); i++) {
            Affection disease = new Affection();
            disease.setId(i);
            disease.setName(NAMES.get(i));
            disease.setColor(COLORS.get(i));
            diseases.add(disease);
        }
        affectionRepo.saveAll(diseases);
    }
}
