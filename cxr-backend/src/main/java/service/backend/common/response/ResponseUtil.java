package service.backend.common.response;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;


public class ResponseUtil {

    private static <T> APIResponse<T> buildResponse(boolean success, String message, T data, int errorCode) {
        APIResponse<T> response = new APIResponse<>();
        response.setSuccess(success);
        response.setMessage(message);
        response.setData(data);
        response.setErrorCode(errorCode);
        return response;
    }

    private static HttpHeaders buildCookieHeader(String token, long maxAgeSeconds) {
        ResponseCookie cookie = ResponseCookie.from("jwt", token)
                .httpOnly(false)
                .secure(false)
                .path("/")
                .maxAge(maxAgeSeconds)
                .sameSite("Lax")
                .build();

        HttpHeaders headers = new HttpHeaders();
        headers.add(HttpHeaders.SET_COOKIE, cookie.toString());
        return headers;
    }

    public static <T> ResponseEntity<APIResponse<T>> success(T data, String message) {
        return new ResponseEntity<>(buildResponse(true, message, data, 0), HttpStatus.OK);
    }

    public static ResponseEntity<APIResponse<Object>> success(String message) {
        return success(null, message);
    }

    public static <T> ResponseEntity<APIResponse<T>> error(String message, HttpStatus status) {
        return new ResponseEntity<>(buildResponse(false, message, null,  status.value()), status);
    }

    public static ResponseEntity<APIResponse<Object>> successCookie(String message, String token) {
        HttpHeaders headers = buildCookieHeader(token, 3600);
        return new ResponseEntity<>(buildResponse(true, message, null,  0), headers, HttpStatus.OK);
    }

    public static ResponseEntity<APIResponse<Object>> logoutCookie() {
        HttpHeaders headers = buildCookieHeader("", 0);
        return new ResponseEntity<>(buildResponse(true, "Logged out successfully", null,  0), headers, HttpStatus.OK);
    }
}