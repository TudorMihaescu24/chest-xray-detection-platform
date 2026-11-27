package service.backend.authorization.service;

import service.backend.authorization.dto.CredentialDTO;
import service.backend.authorization.dto.LoginDTO;
import service.backend.authorization.dto.RegisterDTO;
import service.backend.authorization.models.Credential;
import service.backend.authorization.repository.CredentialRepo;
import service.backend.common.exceptions.DataAccessException;
import service.backend.common.exceptions.UnauthorizedException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class AuthorizationService {

    @Autowired
    private JWTService jwtService;

    @Autowired
    private CredentialRepo credentialRepo;

    @Autowired
    private RestTemplate restTemplate;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public void register(RegisterDTO profile)
    {
        if(credentialRepo.existsUserByEmail(profile.getEmail()))
        {
            throw new IllegalArgumentException("User already Exists!");
        }
        else if(!profile.getPassword().equals(profile.getConfirmPassword()))
        {
            throw new IllegalArgumentException("Passwords do not match!");
        }
        try {
            passwordEncoder.encode(profile.getPassword());

            Credential credential = new Credential();
            credential.setEmail(profile.getEmail());
            credential.setFirstName(profile.getFirstName());
            credential.setLastName(profile.getLastName());
            credential.setPassword(passwordEncoder.encode(profile.getPassword()));
            credentialRepo.save(credential).getId();
        }
        catch (Exception e) {
            throw new RuntimeException("Error creating user!");
        }
    }

    public String login(LoginDTO loginDTO) {
        try {
            Credential credential = credentialRepo.getCredentialByEmail(loginDTO.getEmail());
            if (credential == null) {
                throw new BadCredentialsException("Credential does not exist!");
            }

            if (!passwordEncoder.matches(loginDTO.getPassword(), credential.getPassword())) {
                throw new BadCredentialsException("Invalid password!");
            }
            return jwtService.generateToken(credential);
        } catch (BadCredentialsException e) {
            throw e;
        } catch (DataAccessException e) {
            throw new RuntimeException("Database error during login", e);
        } catch (Exception e) {
            throw new RuntimeException("Unexpected error during login", e);
        }
    }

    public boolean verify(String token) {
        if (token == null || token.isEmpty()) {
            throw new UnauthorizedException("No JWT cookie found");
        }
        try {
            jwtService.validateToken(token);
            return true;
        } catch (Exception e) {
            throw new UnauthorizedException("Invalid JWT token");
        }
    }

    public CredentialDTO info(String token) {
        if (token == null || token.isEmpty()) {
            throw new UnauthorizedException("No JWT cookie found");
        }
        try {
            jwtService.validateToken(token);
            return jwtService.extractClaims(token);
        } catch (Exception e) {
            throw new UnauthorizedException("Invalid JWT token");
        }
    }

}
