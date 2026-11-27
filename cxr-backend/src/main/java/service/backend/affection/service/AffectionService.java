package service.backend.affection.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import service.backend.affection.dto.AffectionDTO;
import service.backend.affection.models.Affection;
import service.backend.affection.repository.AffectionRepo;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AffectionService {

    @Autowired
    private AffectionRepo affectionRepo;

    public List<Affection> findAll() {
        return affectionRepo.findAll();
    }

    public Affection create(AffectionDTO dto) {
        Affection affection = new Affection();
        affection.setName(dto.getName());
        affection.setColor(dto.getColor());
        return affectionRepo.save(affection);
    }
}
