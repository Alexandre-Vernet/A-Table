package com.a_table.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.MethodArgumentNotValidException;

import java.util.stream.Collectors;

@ControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(SecurityException.class)
    public ResponseEntity<?> handleNotAuthenticated(SecurityException securityException) {
        return new ResponseEntity<>(new ErrorResponse("AUTHENTICATION_NEEDED", securityException.getMessage()), HttpStatus.UNAUTHORIZED);
    }

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<?> handleApiException(ApiException apiException) {
        return new ResponseEntity<>(new ErrorResponse(apiException.getCode(), apiException.getMessage()), apiException.getStatus());
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<?> handleAuthenticationException(AuthenticationException authenticationException) {
        return new ResponseEntity<>(new ErrorResponse("INVALID_CREDENTIALS", "Email ou mot de passe incorrect"), HttpStatus.UNAUTHORIZED);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> handleValidationException(MethodArgumentNotValidException validationException) {
        String message = validationException.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getDefaultMessage())
                .collect(Collectors.joining(", "));
        return new ResponseEntity<>(new ErrorResponse("VALIDATION_ERROR", message), HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> handleUnexpectedException(Exception exception) {
        return new ResponseEntity<>(new ErrorResponse("UNEXPECTED_ERROR", "Une erreur inattendue est survenue"), HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
