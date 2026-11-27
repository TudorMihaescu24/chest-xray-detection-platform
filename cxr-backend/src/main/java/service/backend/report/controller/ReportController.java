package service.backend.report.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyEmitter;
import service.backend.common.response.APIResponse;
import service.backend.common.response.ResponseUtil;
import service.backend.detection.models.Detection;
import service.backend.inference.dto.InferenceDTO;
import service.backend.patient.dto.PatientDTO;
import service.backend.report.dto.*;

import java.util.List;
import service.backend.report.service.ReportService;

import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@RestController
@RequestMapping("/report")
public class ReportController {

    @Autowired
    private ReportService reportService;

    private final ExecutorService executor = Executors.newCachedThreadPool();

    @PostMapping(value = "/predict", produces = MediaType.APPLICATION_NDJSON_VALUE)
    public ResponseBodyEmitter predict(@ModelAttribute InferenceDTO inferenceDTO) {
        UUID medicId = (UUID) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();

        ResponseBodyEmitter emitter = new ResponseBodyEmitter(-1L);
        executor.submit(() -> {
            try {
                reportService.process(emitter, inferenceDTO, medicId);
            } catch (Exception e) {
                emitter.completeWithError(e);
            }
        });
        return emitter;
    }

    @GetMapping
    public ResponseEntity<APIResponse<List<AllReportsDTO>>> getAllReports() {
        UUID medicId = (UUID) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ResponseUtil.success(reportService.getAllReports(medicId), "Reports retrieved successfully");
    }

    @GetMapping("/{id}")
    public ResponseEntity<APIResponse<ReportDTO>> getResult(@PathVariable UUID id) {
        return ResponseUtil.success(reportService.getResult(id), "Report retrieved successfully");
    }

    @PatchMapping("/status")
    public ResponseEntity<APIResponse<ReportDTO>> updateReport(@RequestBody ReportDTO dto) {
        return ResponseUtil.success(reportService.updateReport(dto), "Report updated successfully");
    }

    @PatchMapping("/patient")
    public ResponseEntity<APIResponse<PatientDTO>> updatePatient(@RequestBody UpdatePatientDTO dto) {
        return ResponseUtil.success(reportService.updatePatient(dto), "Patient updated successfully");
    }

    @PatchMapping("/detections")
    public ResponseEntity<APIResponse<List<Detection>>> updateDetections(@RequestBody UpdateDetectionsDTO dto) {
        return ResponseUtil.success(reportService.updateDetections(dto), "Detections updated successfully");
    }

    @GetMapping("/{id}/image")
    public ResponseEntity<APIResponse<String>> getImageUrl(@PathVariable UUID id) {
        return ResponseUtil.success(reportService.getImageUrl(id), "Image URL retrieved successfully");
    }

    @GetMapping("/{id}/detections")
    public ResponseEntity<APIResponse<List<Detection>>> getDetections(@PathVariable UUID id) {
        return ResponseUtil.success(reportService.getDetections(id), "Detections retrieved successfully");
    }

    @GetMapping("/{id}/diagnostic")
    public ResponseEntity<APIResponse<String>> getDiagnostic(@PathVariable UUID id) {
        return ResponseUtil.success(reportService.getDiagnostic(id), "Diagnostic retrieved successfully");
    }

    @PostMapping("/{id}/diagnostic-generate")
    public ResponseEntity<APIResponse<String>> generateDiagnostic(@PathVariable UUID id) {
        return ResponseUtil.success(reportService.generateDiagnostic(id), "Diagnostic generated successfully");
    }

    @PatchMapping("/diagnostic")
    public ResponseEntity<APIResponse<String>> updateDiagnostic(@RequestBody UpdateDiagnosticDTO dto) {
        return ResponseUtil.success(reportService.updateDiagnostic(dto), "Diagnostic updated successfully");
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<APIResponse<Void>> deleteReport(@PathVariable UUID id) {
        reportService.deleteReport(id);
        return ResponseUtil.success(null, "Report deleted successfully");
    }
}
