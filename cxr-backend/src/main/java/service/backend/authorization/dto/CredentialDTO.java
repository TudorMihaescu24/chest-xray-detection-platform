package service.backend.authorization.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CredentialDTO {
    private String firstName;
    private String lastName;
    private String email;
}
