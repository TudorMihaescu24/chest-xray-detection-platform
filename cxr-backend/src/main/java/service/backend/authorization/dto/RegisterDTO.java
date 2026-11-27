package service.backend.authorization.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RegisterDTO {
    private String email;
    private String firstName;
    private String lastName;
    private String password;
    private String confirmPassword;
}
