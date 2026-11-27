package service.backend.authorization.service;

import service.backend.authorization.dto.CredentialDTO;
import service.backend.authorization.models.Credential;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SignatureException;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class JWTService {
    private static final String SECRET = "your-very-secret-key-which-should-be-long-enough";
    private static final SecretKey key = Keys.hmacShaKeyFor(SECRET.getBytes());
    private static final long EXPIRATION_TIME = 4 * 3600_000;

    public String generateToken(Credential credential) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("id", credential.getId());
        claims.put("email", credential.getEmail());
        claims.put("firstName", credential.getFirstName());
        claims.put("lastName", credential.getLastName());

        return Jwts.builder()
                .claims(claims)
                .subject(credential.getEmail())
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + EXPIRATION_TIME))
                .signWith(key, Jwts.SIG.HS256)
                .compact();
    }

    public void validateToken(String token) {
        try {
            Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token);
        } catch (ExpiredJwtException e) {
            throw new RuntimeException("Token has expired", e);
        } catch (UnsupportedJwtException e) {
            throw new RuntimeException("Unsupported JWT token", e);
        } catch (MalformedJwtException e) {
            throw new RuntimeException("Malformed JWT token", e);
        } catch (SignatureException e) {
            throw new RuntimeException("Invalid JWT signature", e);
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("JWT token is empty or null", e);
        }
    }

    public Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public CredentialDTO extractClaims(String token) {
        CredentialDTO credentialDTO = new CredentialDTO();
        credentialDTO.setEmail(extractEmail(token));
        credentialDTO.setFirstName(extractFirstName(token));
        credentialDTO.setLastName(extractLastName(token));
        return credentialDTO;
    }

    public String extractFirstName(String token) {
        return extractAllClaims(token).get("firstName", String.class);
    }

    public String extractLastName(String token) {
        return extractAllClaims(token).get("lastName", String.class);
    }

    public String extractEmail(String token) {
        return extractAllClaims(token).get("email", String.class);
    }

    public UUID extractId(String token) {
        String id = extractAllClaims(token).get("id", String.class);
        return UUID.fromString(id);
    }
}