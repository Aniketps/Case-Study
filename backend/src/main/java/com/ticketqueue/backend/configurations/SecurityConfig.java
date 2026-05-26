package com.ticketqueue.backend.configurations;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.ticketqueue.backend.utils.JwtFilter;

import java.util.List;

@Configuration
@EnableMethodSecurity   // Enables @PreAuthorize on CancelController
public class SecurityConfig {

    @Autowired
    private JwtFilter jwtFilter;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .headers(headers -> headers.frameOptions(frame -> frame.disable()))
            .authorizeHttpRequests(auth -> auth
                // Allow H2 console without auth
                .requestMatchers("/h2-console/**").permitAll()
                // Allow login & registration without auth
                .requestMatchers("/api/v1/users/login", "/api/v1/users").permitAll()
                // All other requests require a valid JWT
                .anyRequest().permitAll()          // ← change to .authenticated() when ready
            )
            // Register JWT filter before the default Spring Security filter
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /**
     * CORS configuration that allows the Angular dev server (localhost:4200)
     * and any production origin you deploy to.
     * The @RequestAttribute on UserController reads headers — these must be
     * in the allowed-headers list.
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();

        config.setAllowedOriginPatterns(List.of(
            "http://localhost:4200",   // Angular CLI dev server
            "http://localhost:4300",   // alternate port
            "https://*.yourdomain.com" // replace with your production domain
        ));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of(
            "Content-Type",
            "Authorization",
            "userName",      // ← Required: UserController reads this via @RequestAttribute
            "password"       // ← Required: UserController reads this via @RequestAttribute
        ));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
