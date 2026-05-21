package com.hexacore.backend.controller;

import com.hexacore.backend.entity.Certificate;
import com.hexacore.backend.entity.User;
import com.hexacore.backend.repository.UserRepository;
import com.hexacore.backend.service.CertificateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/certificates")
public class CertificateController {

    @Autowired private CertificateService certificateService;
    @Autowired private UserRepository userRepository;
    @Autowired private org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    @GetMapping("/admin/drop-subject-id")
    public String dropSubjectId() {
        StringBuilder sb = new StringBuilder();
        try {
            String getFkSql = "SELECT CONSTRAINT_NAME FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE " +
                              "WHERE LOWER(TABLE_NAME) = 'certificates' AND COLUMN_NAME = 'subject_id' AND TABLE_SCHEMA = DATABASE()";
            java.util.List<String> fkNames = jdbcTemplate.queryForList(getFkSql, String.class);
            
            sb.append("Found FKs: ").append(fkNames.toString()).append("\n");
            
            for (String fkName : fkNames) {
                try {
                     jdbcTemplate.execute("ALTER TABLE certificates DROP FOREIGN KEY " + fkName);
                     sb.append("Dropped FK OK: ").append(fkName).append("\n");
                } catch (Exception e) {
                     sb.append("Fail FK Drop: ").append(fkName).append(" - ").append(e.getMessage()).append("\n");
                }
            }
            
            String[] tables = {"certificates", "Certificates", "certificate", "Certificate"};
            for (String table : tables) {
                try {
                    jdbcTemplate.execute("ALTER TABLE " + table + " DROP COLUMN subject_id");
                    sb.append("Success: Dropped subject_id (").append(table).append(")\n");
                    return sb.toString();
                } catch (Exception e1) {
                    sb.append("Fail (").append(table).append("): ").append(e1.getMessage().substring(0, Math.min(e1.getMessage().length(), 60))).append("\n");
                }
            }
            return sb.toString();
        } catch (Exception e) {
            return "Outer Error: " + e.getMessage();
        }
    }

    @GetMapping("/admin/list-tables")
    public String listTables() {
        try {
            java.util.List<String> tables = jdbcTemplate.queryForList("SHOW TABLES", String.class);
            return "Tables: " + tables.toString();
        } catch (Exception e) {
            return "Error: " + e.getMessage();
        }
    }

    @GetMapping("/admin/describe-certificates")
    public String describeCertificates() {
        try {
            String sql = "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'certificates' AND TABLE_SCHEMA = DATABASE()";
            java.util.List<String> columns = jdbcTemplate.queryForList(sql, String.class);
            return "Columns: " + columns.toString();
        } catch (Exception e) {
            return "Error: " + e.getMessage();
        }
    }

    @GetMapping("/admin/show-triggers")
    public String showTriggers() {
        try {
            java.util.List<String> triggers = jdbcTemplate.queryForList("SHOW TRIGGERS LIKE 'certificates'", String.class);
            return "Triggers: " + triggers.toString();
        } catch (Exception e) {
            return "Error: " + e.getMessage();
        }
    }

    @GetMapping("/admin/show-create-table")
    public String showCreateTable() {
        try {
            java.util.List<java.util.Map<String, Object>> rows = jdbcTemplate.queryForList("SHOW CREATE TABLE certificates");
            if (!rows.isEmpty()) {
                 return rows.get(0).get("Create Table").toString();
            }
            return "No creation SQL fetched";
        } catch (Exception e) {
            return "Error: " + e.getMessage();
        }
    }

    @GetMapping("/admin/find-subject-id-tables")
    public String findSubjectIdTables() {
        try {
            String sql = "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE COLUMN_NAME = 'subject_id' AND TABLE_SCHEMA = DATABASE()";
            java.util.List<String> tables = jdbcTemplate.queryForList(sql, String.class);
            return "Tables with subject_id: " + tables.toString();
        } catch (Exception e) {
            return "Error: " + e.getMessage();
        }
    }

    @GetMapping("/admin/drop-certificates-table")
    public String dropCertificatesTable() {
        try {
            jdbcTemplate.execute("DROP TABLE IF EXISTS certificates");
            return "Success: Dropped certificates table!";
        } catch (Exception e) {
            return "Error: " + e.getMessage();
        }
    }

    @PostMapping("/claim/{playlistId}")
    public ResponseEntity<?> claimCertificate(@PathVariable("playlistId") String playlistId, Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.status(401).body(Map.of("message", "User not authenticated."));
        }
        String email = authentication.getName();
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("message", "User not found."));
        }

        try {
            Certificate certificate = certificateService.claimCertificate(userOpt.get().getId(), playlistId);
            return ResponseEntity.ok(certificate);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<?> getMyCertificates(Authentication authentication) {
        if (authentication == null) return ResponseEntity.status(401).build();
        String email = authentication.getName();
        Optional<User> user = userRepository.findByEmail(email);
        if (user.isEmpty()) return ResponseEntity.status(404).build();

        return ResponseEntity.ok(certificateService.getByUserId(user.get().getId()));
    }

    @GetMapping("/verify/{certificateNo}")
    public ResponseEntity<?> verifyCertificate(@PathVariable("certificateNo") String certificateNo) {
        Optional<Certificate> certificate = certificateService.getByCertificateNo(certificateNo);
        
        if (certificate.isPresent()) {
            Certificate cert = certificate.get();
            return ResponseEntity.ok(Map.of(
                "fullName", cert.getUser() != null ? cert.getUser().getFullName() : "Unknown User",
                "courseName", cert.getPlaylist() != null ? cert.getPlaylist().getTitle() : "Unknown Playlist",
                "issuedAt", cert.getIssuedAt(),
                "score", cert.getScore(),
                "certificateNo", cert.getCertificateNo()
            ));
        } else {
            return ResponseEntity.status(404).body(Map.of("message", "Certificate not found or invalid."));
        }
    }
}
