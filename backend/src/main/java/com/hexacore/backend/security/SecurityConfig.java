package com.hexacore.backend.security;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

        private final JwtAuthenticationFilter jwtAuthFilter;
        private final RateLimitingFilter rateLimitingFilter;
        private final CustomUserDetailsService userDetailsService;

        @Bean
        public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
                http
                                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                                .csrf(AbstractHttpConfigurer::disable)
                                .httpBasic(AbstractHttpConfigurer::disable)
                                .headers(headers -> headers
                                                .contentSecurityPolicy(csp -> csp
                                                                .policyDirectives("default-src 'self'; " +
                                                                                "script-src 'self' 'unsafe-inline' https://www.youtube.com https://s.ytimg.com https://accounts.google.com; "
                                                                                +
                                                                                "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
                                                                                +
                                                                                "img-src 'self' data: https://lh3.googleusercontent.com https://googleusercontent.com https://images.unsplash.com https://loremflickr.com; "
                                                                                +
                                                                                "frame-src 'self' blob: http://localhost:3000 http://localhost:8080 https://www.youtube.com https://accounts.google.com https://hexacoreclasses.in https://hexacoreclasses-b5dfe.web.app; "
                                                                                +
                                                                                "frame-ancestors 'self' https://hexacoreclasses.in https://hexacoreclasses-b5dfe.web.app; "
                                                                                +
                                                                                "connect-src 'self' http://localhost:8080 http://127.0.0.1:8080 http://[::1]:8080 https://api.hexacoreclasses.in https://accounts.google.com https://www.googleapis.com;"))
                                                .frameOptions(frame -> frame.disable())
                                                .xssProtection(xss -> xss.headerValue(
                                                                org.springframework.security.web.header.writers.XXssProtectionHeaderWriter.HeaderValue.ENABLED_MODE_BLOCK))
                                                .contentTypeOptions(
                                                                org.springframework.security.config.annotation.web.configurers.HeadersConfigurer.ContentTypeOptionsConfig::disable))
                                .authorizeHttpRequests(auth -> auth
                                                .requestMatchers("/api/auth/**").permitAll()
                                                .requestMatchers("/api/public/**").permitAll()
                                                .requestMatchers("/uploads/**").permitAll()
                                                .requestMatchers("/api/admin/automation/**").permitAll()
                                                .requestMatchers("/api/certificates/verify/**").permitAll()
                                                .requestMatchers("/api/admin/ai-configs/**").permitAll()
                                                .requestMatchers("/api/admin/ai-configs").permitAll()
                                                // Super Admin exclusive routes
                                                .requestMatchers("/api/super-admin/**").hasRole("SUPER_ADMIN")
                                                // Operations routes (Super Admin only)
                                                .requestMatchers("/api/ops-admin/**").hasRole("SUPER_ADMIN")
                                                // Admin/Instructor routes (accessible by both ADMIN and SUPER_ADMIN)
                                                .requestMatchers("/api/admin/**").hasAnyRole("ADMIN", "SUPER_ADMIN")
                                                .requestMatchers("/api/admin/content/**").hasAnyRole("ADMIN", "SUPER_ADMIN")
                                                .requestMatchers(org.springframework.http.HttpMethod.GET,
                                                                "/api/subjects/**", "/api/subjects",
                                                                "/api/playlists/**", "/api/playlists",
                                                                "/api/videos/**", "/api/videos",
                                                                "/api/pdfs/**", "/api/pdfs",
                                                                "/api/articles/**", "/api/articles",
                                                                "/api/doubts/**", "/api/doubts",
                                                                "/api/credits/**", "/api/credits",
                                                                "/api/mock-tests/**", "/api/mock-tests",
                                                                "/api/community_stats", "/api/student_stats",
                                                                "/api/recent_activity", "/api/leaderboard/**",
                                                                "/api/leaderboard",
                                                                "/api/users/**", "/api/users",
                                                                "/api/users/profile",
                                                                "/api/progress",
                                                                "/api/bookmarks/**", "/api/bookmarks",
                                                                "/api/library/folders",
                                                                "/api/library/stream/**",
                                                                "/api/library/oauth/callback",
                                                                "/api/library/oauth/authorize",
                                                                "/api/live-classes/**", "/api/live-classes")
                                                .permitAll()
                                                // Referral validation — public for signup/purchase flow
                                                .requestMatchers(org.springframework.http.HttpMethod.POST,
                                                                "/api/referrals/validate", "/api/referrals/apply")
                                                .permitAll()
                                                // Razorpay — status check and payment config are public
                                                .requestMatchers(org.springframework.http.HttpMethod.GET,
                                                                "/api/payments/razorpay/status",
                                                                "/api/payments/razorpay/payment-config")
                                                .permitAll()
                                                .requestMatchers("/error").permitAll()
                                                .anyRequest().authenticated())
                                .exceptionHandling(
                                                ex -> ex.authenticationEntryPoint(
                                                                (request, response, authException) -> {
                                                                        response.setHeader("WWW-Authenticate",
                                                                                        "Bearer");
                                                                        response.setStatus(
                                                                                        jakarta.servlet.http.HttpServletResponse.SC_UNAUTHORIZED);
                                                                        response.setContentType("application/json");
                                                                        response.getWriter().write(
                                                                                        "{\"error\": \"Unauthorized\", \"message\": \""
                                                                                                        + authException.getMessage()
                                                                                                        + "\"}");
                                                                }))
                                .sessionManagement(session -> session
                                                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                                .authenticationProvider(authenticationProvider())
                                .addFilterBefore(rateLimitingFilter, UsernamePasswordAuthenticationFilter.class)
                                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

                return http.build();
        }

        @Bean
        public AuthenticationProvider authenticationProvider() {
                DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
                authProvider.setUserDetailsService(userDetailsService);
                authProvider.setPasswordEncoder(passwordEncoder());
                return authProvider;
        }

        @Bean
        public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
                return config.getAuthenticationManager();
        }

        @Bean
        public PasswordEncoder passwordEncoder() {
                return new BCryptPasswordEncoder();
        }

        @Bean
        public CorsConfigurationSource corsConfigurationSource() {
                CorsConfiguration configuration = new CorsConfiguration();
                // Frontend origin explicitly allowed
                configuration.setAllowedOrigins(
                                Arrays.asList(
                                                "http://localhost:3000",
                                                "http://127.0.0.1:3000",
                                                "http://[::1]:3000",
                                                "http://localhost:5173",
                                                "http://127.0.0.1:5173",
                                                "https://hexacoreclasses.in",
                                                "https://www.hexacoreclasses.in",
                                                "https://api.hexacoreclasses.in",
                                                "https://hexacoreclasses-b5dfe.web.app",
                                                "https://hexacoreclasses-b5dfe.firebaseapp.com"
                                ));
                configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
                configuration.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type"));
                configuration.setAllowCredentials(true);

                UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
                source.registerCorsConfiguration("/**", configuration);
                return source;
        }
}
