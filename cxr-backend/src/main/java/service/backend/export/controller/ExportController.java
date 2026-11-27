package service.backend.export.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import service.backend.authorization.service.JWTService;
import service.backend.common.response.APIResponse;
import service.backend.common.response.ResponseUtil;
import service.backend.export.dto.EmailDTO;
import service.backend.export.dto.ExportDTO;
import service.backend.export.dto.NewExportDTO;
import service.backend.export.dto.PreviewDTO;
import service.backend.export.service.ExportService;
import service.backend.report.dto.ReportDTO;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/export")
public class ExportController {

    @Autowired
    private ExportService exportService;

    @Autowired
    private JWTService jwtService;

    @GetMapping
    public ResponseEntity<APIResponse<List<ExportDTO>>> getAll(
            @CookieValue("jwt") String token) {
        UUID medicId = jwtService.extractId(token);
        return ResponseUtil.success(exportService.findAll(medicId), "Exports retrieved successfully");
    }

    @PostMapping("/expire/{token}")
    public ResponseEntity<APIResponse<Object>> expire(@PathVariable String token) {
        exportService.expire(token);
        return ResponseUtil.success("Report expired");
    }

    @PostMapping
    public ResponseEntity<APIResponse<ExportDTO>> create(
            @RequestBody NewExportDTO dto,
            @CookieValue("jwt") String token) {
        UUID medicId = jwtService.extractId(token);
        return ResponseUtil.success(exportService.create(dto, medicId), "Export created successfully");
    }

    @GetMapping("/preview/{token}")
    public ResponseEntity<APIResponse<PreviewDTO>> preview(@PathVariable String token) {
        return ResponseUtil.success(exportService.getReportByToken(token), "Report retrieved successfully");
    }

    @GetMapping("/{reportId}/download")
    public ResponseEntity<byte[]> download(@PathVariable UUID reportId) {
        byte[] pdf = exportService.generatePdf(reportId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"report-" + reportId + ".pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    @PostMapping("/{reportId}/email")
    public ResponseEntity<APIResponse<Void>> email(
            @PathVariable UUID reportId,
            @RequestBody EmailDTO dto) {
        exportService.sendEmail(reportId, dto.getEmail());
        return ResponseUtil.success(null, "Report sent to " + dto.getEmail());
    }
}
