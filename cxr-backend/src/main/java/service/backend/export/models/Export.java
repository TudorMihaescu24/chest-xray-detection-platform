package service.backend.export.models;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@Entity
@Table(name = "export")
public class Export {
    @Id
    @GeneratedValue()
    private Integer id;

    @Column(nullable = false)
    private String token;

    @Column(nullable = false)
    private String reportId;

    @Column(nullable = false)
    private UUID medicId;

    private String patientFirstName;
    private String patientLastName;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime availableUntil;
}
