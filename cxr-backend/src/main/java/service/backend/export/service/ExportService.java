package service.backend.export.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import service.backend.authorization.models.Credential;
import service.backend.authorization.repository.CredentialRepo;
import service.backend.common.exceptions.InvalidInput;
import service.backend.common.exceptions.NotFoundException;
import service.backend.export.dto.ExportDTO;
import service.backend.export.dto.NewExportDTO;
import service.backend.export.dto.PreviewDTO;
import service.backend.export.models.Export;
import service.backend.export.repository.ExportRepo;
import service.backend.report.dto.ReportDTO;
import service.backend.report.models.Report;
import service.backend.report.models.StatusReport;
import service.backend.report.repository.ReportRepo;
import service.backend.report.service.ReportService;
import service.backend.xray.service.MinioService;

import java.io.InputStream;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class ExportService {

    @Autowired private ExportRepo exportRepo;
    @Autowired private ReportRepo reportRepo;
    @Autowired private CredentialRepo credentialRepo;
    @Autowired private ReportService reportService;
    @Autowired private MinioService minioService;
    @Autowired private PdfService pdfService;
    @Autowired private EmailService emailService;

    public List<ExportDTO> findAll(UUID medicId) {
        return exportRepo.findByMedicId(medicId).stream()
                .map(this::toDTO)
                .toList();
    }

    public ExportDTO create(NewExportDTO dto, UUID medicId) {
        Report report = reportRepo.findById(UUID.fromString(dto.getReportId()))
                .orElseThrow(() -> new NotFoundException("Report not found"));

        if (report.getStatus() != StatusReport.COMPLETED) {
            throw new InvalidInput("Only completed reports can be exported");
        }

        Export export = new Export();
        export.setReportId(dto.getReportId());
        export.setAvailableUntil(dto.getAvailableUntil());
        export.setMedicId(medicId);
        export.setToken(UUID.randomUUID().toString());
        export.setPatientFirstName(report.getPatient().getFirstName());
        export.setPatientLastName(report.getPatient().getLastName());
        return toDTO(exportRepo.save(export));
    }

    public void expire(String token) {
        Export export = exportRepo.findByToken(token)
                .orElseThrow(() -> new NotFoundException("Invalid token"));
        export.setAvailableUntil(LocalDateTime.now());
        exportRepo.save(export);
    }

    @Transactional(readOnly = true)
    public PreviewDTO getReportByToken(String token) {
        Export export = exportRepo.findByToken(token)
                .orElseThrow(() -> new NotFoundException("Invalid token"));

        if (export.getAvailableUntil() != null && export.getAvailableUntil().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.GONE, "This export link has expired");
        }

        ReportDTO report = reportService.getResult(UUID.fromString(export.getReportId()));

        Credential medic = credentialRepo.findById(export.getMedicId())
                .orElseThrow(() -> new NotFoundException("Medic not found"));

        PreviewDTO preview = new PreviewDTO();
        preview.setReportId(report.getReportId());
        preview.setPatient(report.getPatient());
        preview.setClassifications(report.getClassifications());
        preview.setDetections(report.getDetections());
        preview.setImageUrl(report.getImageUrl());
        preview.setDiagnostic(report.getDiagnostic());
        preview.setCreatedAt(report.getCreatedAt());
        preview.setMedicFirstName(medic.getFirstName());
        preview.setMedicLastName(medic.getLastName());
        preview.setMedicEmail(medic.getEmail());
        preview.setModelName(report.getModelName());

        return preview;
    }

    @Transactional(readOnly = true)
    public byte[] generatePdf(UUID reportId) {
        Report report = reportRepo.findById(reportId)
                .orElseThrow(() -> new NotFoundException("Report not found"));

        byte[] imageBytes = null;
        try {
            InputStream stream = minioService.getImage(report.getImagePath());
            imageBytes = stream.readAllBytes();
        } catch (Exception ignored) {}

        return pdfService.generate(report, imageBytes);
    }

    @Transactional(readOnly = true)
    public void sendEmail(UUID reportId, String email) {
        byte[] pdf = generatePdf(reportId);
        emailService.sendReport(email, reportId.toString(), pdf);
    }

    private ExportDTO toDTO(Export export) {
        ExportDTO dto = new ExportDTO();
        dto.setId(export.getId());
        dto.setToken(export.getToken());
        dto.setReportId(export.getReportId());
        dto.setMedicId(export.getMedicId());
        dto.setPatientFirstName(export.getPatientFirstName());
        dto.setPatientLastName(export.getPatientLastName());
        dto.setCreatedAt(export.getCreatedAt());
        dto.setAvailableUntil(export.getAvailableUntil());
        return dto;
    }
}
