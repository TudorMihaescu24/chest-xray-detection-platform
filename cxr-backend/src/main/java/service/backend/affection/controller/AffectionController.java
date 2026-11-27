package service.backend.affection.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import service.backend.affection.dto.AffectionDTO;
import service.backend.affection.models.Affection;
import service.backend.affection.service.AffectionService;
import service.backend.common.response.APIResponse;
import service.backend.common.response.ResponseUtil;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/affection")
public class AffectionController {

    @Autowired
    private AffectionService affectionService;

    @GetMapping
    public ResponseEntity<APIResponse<List<Affection>>> getAll() {
        return ResponseUtil.success(affectionService.findAll(), "Diseases retrieved successfully");
    }

    @PostMapping
    public ResponseEntity<APIResponse<Affection>> create(@RequestBody AffectionDTO dto) {
        return ResponseUtil.success(affectionService.create(dto), "Disease created successfully");
    }
}
