package service.backend.authorization.repository;

import service.backend.authorization.models.Credential;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;


public interface CredentialRepo extends JpaRepository<Credential, UUID> {
    boolean existsUserByEmail(String email);

    Credential getCredentialByEmail(String email);
}
