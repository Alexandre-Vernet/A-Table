package com.a_table.auth;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
public class AuthCookieService {

    public static final String ACCESS_TOKEN_COOKIE = "access_token";

    @Value("${security.jwt.expiration-time}")
    private long jwtExpiration;

    public void addAccessTokenCookie(HttpServletResponse response, String jwt) {
        response.addHeader(HttpHeaders.SET_COOKIE, accessTokenCookie(jwt, Duration.ofMillis(jwtExpiration)).toString());
    }

    public void clearAccessTokenCookie(HttpServletResponse response) {
        response.addHeader(HttpHeaders.SET_COOKIE, accessTokenCookie("", Duration.ZERO).toString());
    }

    // SameSite=Strict still reaches the API from the app: "site" is scheme + registrable domain,
    // so a subdomain-only split (app on one subdomain, API on another) or a port-only split
    // (localhost dev) counts as same-site. This is what blocks the classic cross-site CSRF
    // request (from an unrelated origin) from ever carrying this cookie, without needing a
    // separate CSRF token to check on every mutating request.
    private ResponseCookie accessTokenCookie(String value, Duration maxAge) {
        return ResponseCookie.from(ACCESS_TOKEN_COOKIE, value)
                .httpOnly(true)
                .secure(true)
                .sameSite("Strict")
                .path("/")
                .maxAge(maxAge)
                .build();
    }
}
