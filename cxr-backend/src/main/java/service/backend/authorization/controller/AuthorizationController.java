package service.backend.authorization.controller;

import service.backend.authorization.dto.CredentialDTO;
import service.backend.authorization.dto.LoginDTO;
import service.backend.authorization.dto.RegisterDTO;
import service.backend.common.response.APIResponse;
import service.backend.common.response.ResponseUtil;
import service.backend.authorization.service.AuthorizationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthorizationController {
    @Autowired
    private AuthorizationService authorizationService;

    @PostMapping("/register")
    public ResponseEntity<APIResponse<Object>> createUser(@RequestBody RegisterDTO registerDTO) {
        authorizationService.register(registerDTO);
        return ResponseUtil.success("User registered successfully!");
    }

    @PostMapping("/login")
    public ResponseEntity<APIResponse<Object>> login(@RequestBody LoginDTO loginDTO) {
        String token = authorizationService.login(loginDTO);
        return ResponseUtil.successCookie("User login successfully!", token);
    }

    @PostMapping("/logout")
    public ResponseEntity<APIResponse<Object>> logout(@RequestBody LoginDTO loginDTO) {
        return ResponseUtil.logoutCookie();
    }

    @GetMapping("/info")
    public ResponseEntity<APIResponse<Object>> info(@CookieValue(value = "jwt", required = true) String token) {
        CredentialDTO credentialDTO = authorizationService.info(token);
        return ResponseUtil.success(credentialDTO, "Retrieving info with success !");
    }

    @GetMapping("/verify")
    public ResponseEntity<APIResponse<Object>> verify(@CookieValue(value = "jwt", required = true) String token) {
        boolean valid = authorizationService.verify(token);
        return ResponseUtil.success(valid, "Valid token");
    }
}
