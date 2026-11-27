package service.backend.diagnostic.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import service.backend.diagnostic.models.Diagnostic;
import service.backend.diagnostic.repo.DiagnosticRepo;
import service.backend.report.models.Report;
import service.backend.report.repository.ReportRepo;

import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DiagnosticService {

    @Autowired
    private DiagnosticRepo diagnosticRepo;

    @Autowired
    private ReportRepo reportRepo;

    @Value("${ollama.model:llama3.2}")
    private String model;

    private final RestClient client;

    public DiagnosticService(@Value("${ollama.url:http://localhost:11434}") String ollamaUrl) {
        this.client = RestClient.builder()
                .baseUrl(ollamaUrl)
                .build();
    }

    public String generateDiagnostic(Report report) {
        Map<String, Object> requestBody = Map.of(
                "model", model,
                "prompt", buildPrompt(report),
                "stream", false
        );

        Map<String, Object> response = client.post()
                .uri("/api/generate")
                .contentType(MediaType.APPLICATION_JSON)
                .body(requestBody)
                .retrieve()
                .body(new ParameterizedTypeReference<>() {});

        String content = (String) response.get("response");
        updateDiagnostic(report, content);
        return content;
    }

    public String updateDiagnostic(Report report, String content) {
        Diagnostic diagnostic = report.getDiagnostic();
        if (diagnostic == null) {
            diagnostic = new Diagnostic();
        }
        diagnostic.setContent(content);
        diagnostic = diagnosticRepo.save(diagnostic);
        report.setDiagnostic(diagnostic);
        reportRepo.save(report);
        return content;
    }

    private String buildPrompt(Report report) {
        String classifications = report.getClassifications().stream()
                .map(c -> "  - Class ID %d → %.1f%% confidence"
                        .formatted(c.getClass_id(), c.getConfidence()))
                .collect(Collectors.joining("\n"));

        String detections = report.getDetections().stream()
                .map(d -> "  - Class ID %d at (%.2f, %.2f) size %.2f×%.2f → %.1f%% confidence"
                        .formatted(d.getClass_id(), d.getX_center(), d.getY_center(),
                                   d.getWidth(), d.getHeight(), d.getConfidence()))
                .collect(Collectors.joining("\n"));

        return """
                You are a medical imaging AI assistant helping radiologists. 
                This is a chest X-ray. Do not add personal informations. Use the detections and classifications i gave you.
                Generate a professional diagnostic report in **Markdown** based on the following analysis results.
                Be precise, clinical in tone, and avoid making definitive diagnoses — use language like
                "findings suggest", "consistent with", "may indicate".
                Use the detections and classifications given below:
                Classifications:
                %s
                Detections:
                %s

                Generate a report with exactly these sections:

                ### Summary
                Brief 2-3 sentence overview of the findings.

                ### Findings
                Detailed description of what was detected and where.

                ### Impression
                Clinical interpretation of the results, using cautious language.

                ### Recommendation
                Suggested next steps (further imaging, specialist review, etc.).

                ---
                Respond ONLY with the Markdown report. No preamble, no explanation.
                """.formatted(
                report.getPatient().getId(),
                report.getImagePath(),
                classifications.isEmpty() ? "  - No classifications found" : classifications,
                detections.isEmpty()      ? "  - No detections found"      : detections
        );
    }
}
