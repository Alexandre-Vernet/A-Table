package com.a_table.config;

import com.a_table.auth.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;


@Configuration
public class SecurityConfig {

    private final AuthenticationProvider authenticationProvider;
    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter, AuthenticationProvider authenticationProvider) {
        this.authenticationProvider = authenticationProvider;
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                .csrf(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(auth ->
                        // NB: server.servlet.context-path=/api is already stripped by the servlet
                        // container before Spring Security matches the request, so patterns below
                        // must NOT be prefixed with "/api" (a previous version of this config used
                        // "/api/..." patterns that could never match, leaving every one of these
                        // routes effectively public - see audit notes).
                        auth
                                .requestMatchers(HttpMethod.POST, "/recipe/**").authenticated()
                                .requestMatchers(HttpMethod.PUT, "/recipe/**").authenticated()
                                .requestMatchers(HttpMethod.DELETE, "/recipe/**").authenticated()
                                .requestMatchers(HttpMethod.GET, "/users/me").authenticated()
                                .requestMatchers(HttpMethod.GET, "/users/deactivate").authenticated()
                                .requestMatchers(HttpMethod.GET, "/recipe-saved/**").authenticated()
                                .requestMatchers(HttpMethod.POST, "/recipe-saved/**").authenticated()
                                .anyRequest().permitAll())
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .authenticationProvider(authenticationProvider)
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
    }
}