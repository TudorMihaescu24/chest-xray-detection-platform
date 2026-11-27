package service.backend.report.service;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyEmitter;
import service.backend.authorization.models.Credential;
import service.backend.common.exceptions.NotFoundException;
import service.backend.diagnostic.service.DiagnosticService;
import service.backend.authorization.repository.CredentialRepo;
import service.backend.classification.models.Classification;
import service.backend.classification.service.ClassificationService;
import service.backend.common.chunk.ChunkUtil;
import service.backend.detection.dto.DetectionDTO;
import service.backend.detection.models.Detection;
import service.backend.detection.service.DetectionService;
import service.backend.inference.dto.InferenceDTO;
import service.backend.inference.dto.InferenceResultDTO;
import service.backend.inference.service.InferenceService;
import service.backend.patient.dto.PatientDTO;
import service.backend.patient.models.Patient;
import service.backend.patient.service.PatientService;
import service.backend.report.dto.*;
import service.backend.report.models.Report;
import service.backend.report.models.StatusReport;
import service.backend.report.repository.ReportRepo;
import service.backend.xray.service.MinioService;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@Service
public class ReportService {

    @Autowired private InferenceService inferenceService;
    @Autowired private PatientService patientService;
    @Autowired private ClassificationService classificationService;
    @Autowired private DetectionService detectionService;
    @Autowired private CredentialRepo credentialRepo;
    @Autowired private DiagnosticService diagnosticService;
    @Autowired private ReportRepo reportRepo;
    @Autowired private MinioService minioService;

    @Transactional(readOnly = true)
    public ReportDTO getResult(UUID id) {
        Report report = reportRepo.findById(id)
                .orElseThrow(() -> new NotFoundException("Report not found"));

        String imageUrl;
        try {
            imageUrl = minioService.getPresignedUrl(report.getImagePath());
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate image URL", e);
        }

        ReportDTO dto = new ReportDTO();
        dto.setReportId(report.getId());
        dto.setPatient(patientService.toDTO(report.getPatient()));
        dto.setClassifications(report.getClassifications());
        dto.setDetections(report.getDetections());
        dto.setImageUrl(imageUrl);
        dto.setDiagnostic(report.getDiagnostic() != null ? report.getDiagnostic().getContent() : null);
        dto.setStatus(report.getStatus());
        dto.setModelName(report.getModelName());
        dto.setCreatedAt(report.getCreatedAt());
        return dto;
    }

    public void process(ResponseBodyEmitter emitter, InferenceDTO inferenceDTO, UUID medicId) throws IOException {
        try {
            PatientDTO patientDTO = inferenceDTO.getPatient();
            boolean isNewPatient = patientDTO.getId() == null || patientDTO.getId().isBlank();

            if (isNewPatient) patientService.validate(patientDTO);

            Credential medic = credentialRepo.findById(medicId)
                    .orElseThrow(() -> new NotFoundException("Medic not found"));

            ChunkUtil.sendStatus(emitter, 1, "Preprocessing and classifying...");
            var preprocessed = inferenceService.preprocess(inferenceDTO.getImage());

            List<Classification> classifications = preprocessed.getClassifications().stream()
                    .map(item -> {
                        Classification c = new Classification();
                        c.setClass_id(item.getClass_id());
                        c.setConfidence(item.getConfidence());
                        return c;
                    }).toList();

            List<Detection> detectionList = List.of();
            if (preprocessed.isToDetector()) {
                ChunkUtil.sendStatus(emitter, 2, "Running detection...");
                DetectionDTO detections = inferenceService.detect(preprocessed.getImage(), inferenceDTO.getModel());
                detectionList = detections.getDetections();
            }

            ChunkUtil.sendStatus(emitter, 3, "Saving information...");

            Patient patient = isNewPatient
                    ? patientService.createPatient(patientDTO)
                    : patientService.findById(patientDTO.getId());

            String fileKey = UUID.randomUUID().toString();
            String imagePath = minioService.uploadBase64Image(preprocessed.getImage(), medicId, fileKey);

            Report report = new Report();
            report.setMedic(medic);
            report.setPatient(patient);
            report.setStatus(StatusReport.DRAFT);
            report.setImagePath(imagePath);
            report.setModelName(inferenceDTO.getModel());
            report = reportRepo.save(report);

            classificationService.saveAll(classifications, report);
            if (!detectionList.isEmpty()) detectionService.saveAll(detectionList, report);

            InferenceResultDTO result = new InferenceResultDTO();
            result.setReportId(report.getId());
            ChunkUtil.sendResult(emitter, result, "Analysis complete");

        } catch (ConstraintViolationException e) {
            String message = e.getConstraintViolations().stream()
                    .map(ConstraintViolation::getMessage)
                    .findFirst()
                    .orElse("Invalid patient data");
            ChunkUtil.sendError(emitter, message, HttpStatus.BAD_REQUEST);
        } catch (Exception e) {
            String message = e.getMessage();
            if (message == null || message.contains(": null")) {
                message = "Could not connect to the analysis service. Please ensure it is running.";
            }
            ChunkUtil.sendError(emitter, message, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Transactional
    public ReportDTO updateReport(ReportDTO reportDTO) {
        Report report = reportRepo.findById(reportDTO.getReportId())
                .orElseThrow(() -> new NotFoundException("Report not found"));
        if (reportDTO.getStatus() != null) {
            report.setStatus(reportDTO.getStatus());
        }
        reportRepo.save(report);
        return getResult(report.getId());
    }

    @Transactional
    public PatientDTO updatePatient(UpdatePatientDTO dto) {
        Report report = reportRepo.findById(dto.getReportID())
                .orElseThrow(() -> new NotFoundException("Report not found"));
        Patient updated = patientService.updatePatient(report.getPatient(), dto.getPatient());
        return patientService.toDTO(updated);
    }

    @Transactional
    public List<Detection> updateDetections(UpdateDetectionsDTO dto) {
        Report report = reportRepo.findById(dto.getReportID())
                .orElseThrow(() -> new NotFoundException("Report not found"));
        report.getDetections().clear();

        List<Detection> fresh = dto.getDetections().stream().map(d -> {
            Detection det = new Detection();
            det.setClass_id(d.getClass_id());
            det.setConfidence(d.getConfidence());
            det.setX_center(d.getX_center());
            det.setY_center(d.getY_center());
            det.setWidth(d.getWidth());
            det.setHeight(d.getHeight());
            return det;
        }).toList();

        detectionService.saveAll(fresh, report);
        return report.getDetections();
    }

    @Transactional
    public String generateDiagnostic(UUID reportId) {
        Report report = reportRepo.findById(reportId)
                .orElseThrow(() -> new NotFoundException("Report not found"));
        return diagnosticService.generateDiagnostic(report);
    }

    @Transactional
    public String updateDiagnostic(UpdateDiagnosticDTO dto) {
        Report report = reportRepo.findById(dto.getReportId())
                .orElseThrow(() -> new NotFoundException("Report not found"));
        return diagnosticService.updateDiagnostic(report, dto.getContent());
    }

    @Transactional(readOnly = true)
    public List<AllReportsDTO> getAllReports(UUID medicId) {
        return reportRepo.findByMedicId(medicId).stream()
                .map(report -> {
                    AllReportsDTO dto = new AllReportsDTO();
                    dto.setReportId(report.getId().toString());
                    dto.setPatientFirstName(report.getPatient().getFirstName());
                    dto.setPatientLastName(report.getPatient().getLastName());
                    dto.setStatusReport(report.getStatus());
                    dto.setModelName(report.getModelName());
                    dto.setCreatedAt(report.getCreatedAt());
                    return dto;
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public String getImageUrl(UUID id) {
        Report report = reportRepo.findById(id)
                .orElseThrow(() -> new NotFoundException("Report not found"));
        try {
            return minioService.getPresignedUrl(report.getImagePath());
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate image URL", e);
        }
    }

    @Transactional(readOnly = true)
    public List<Detection> getDetections(UUID id) {
        Report report = reportRepo.findById(id)
                .orElseThrow(() -> new NotFoundException("Report not found"));
        return report.getDetections();
    }

    @Transactional(readOnly = true)
    public String getDiagnostic(UUID id) {
        Report report = reportRepo.findById(id)
                .orElseThrow(() -> new NotFoundException("Report not found"));
        if (report.getDiagnostic() == null) return null;
        return report.getDiagnostic().getContent();
    }

    @Transactional
    public void deleteReport(UUID id) {
        Report report = reportRepo.findById(id)
                .orElseThrow(() -> new NotFoundException("Report not found"));
        reportRepo.delete(report);
    }
}
