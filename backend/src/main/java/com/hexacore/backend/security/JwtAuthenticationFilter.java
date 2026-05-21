package com.hexacore.backend.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import jakarta.annotation.Nonnull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;
    private final com.hexacore.backend.repository.UserRepository userRepository;

    @Override
    protected void doFilterInternal(
            @Nonnull HttpServletRequest request,
            @Nonnull HttpServletResponse response,
            @Nonnull FilterChain filterChain) throws ServletException, IOException {
        final String authHeader = request.getHeader("Authorization");
        String jwt = null;
        final String userEmail;

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            jwt = authHeader.substring(7);
        } else {
            // Check for JWT in cookies
            if (request.getCookies() != null) {
                for (jakarta.servlet.http.Cookie cookie : request.getCookies()) {
                    if ("jwt".equals(cookie.getName())) {
                        jwt = cookie.getValue();
                        break;
                    }
                }
            }
        }

        if (jwt == null) {
            filterChain.doFilter(request, response);
            return;
        }

        try {
            userEmail = jwtService.extractUsername(jwt);

            if (userEmail != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                UserDetails userDetails = this.userDetailsService.loadUserByUsername(userEmail);

                if (jwtService.isTokenValid(jwt, userDetails)) {
                    UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                            userDetails,
                            null,
                            userDetails.getAuthorities());
                    authToken.setDetails(
                            new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authToken);

                    // Update lastActiveAt (with throttle to every 15 mins)
                    updateLastActiveAt(userEmail);
                }
            }
        } catch (Exception e) {
            // Log issue with JWT token
        }

        filterChain.doFilter(request, response);
    }

    private void updateLastActiveAt(String email) {
        try {
            userRepository.findByEmail(email).ifPresent(user -> {
                java.time.LocalDateTime now = java.time.LocalDateTime.now();
                java.time.LocalDate today = now.toLocalDate();

                if (user.getLastActiveAt() == null) {
                    user.setLastActiveAt(now);
                    userRepository.save(user);
                } else {
                    java.time.LocalDate lastActiveDate = user.getLastActiveAt().toLocalDate();
                    if (lastActiveDate.isBefore(today) || user.getLastActiveAt().isBefore(now.minusMinutes(15))) {
                        user.setLastActiveAt(now);
                        userRepository.save(user);
                    }
                }
            });
        } catch (Exception e) {
            // Ignore error to avoid blocking request
        }
    }
}
