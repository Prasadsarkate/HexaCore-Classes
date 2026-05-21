package com.hexacore.backend.controller;

import com.hexacore.backend.entity.Answer;
import com.hexacore.backend.entity.Doubt;
import com.hexacore.backend.repository.AnswerRepository;
import com.hexacore.backend.service.DoubtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/doubts")

@RequiredArgsConstructor
public class DoubtController {

    private final DoubtService doubtService;
    private final AnswerRepository answerRepository;

    @GetMapping
    public ResponseEntity<List<Doubt>> getDoubts(
            @RequestParam(name = "channel", required = false) String channel,
            @RequestParam(name = "user_id", required = false) String userId) {
        return ResponseEntity.ok(doubtService.getAllDoubts(channel, userId));
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<Doubt>> getDoubtsByStudent(@PathVariable("studentId") String studentId) {
        return ResponseEntity.ok(doubtService.getDoubtsByStudent(studentId));
    }

    @GetMapping("/status/{status}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Doubt>> getDoubtsByStatus(@PathVariable("status") Doubt.Status status) {
        return ResponseEntity.ok(doubtService.getDoubtsByStatus(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Doubt> getDoubtById(@PathVariable("id") String id) {
        return doubtService.getDoubtById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @SuppressWarnings("unchecked")
    public ResponseEntity<Doubt> createDoubt(@RequestBody java.util.Map<String, Object> payload) {
        Doubt doubt = new Doubt();

        // Extract student ID (handles both snake_case and camelCase)
        String studentId = null;
        if (payload.containsKey("student_id")) {
            studentId = (String) payload.get("student_id");
        } else if (payload.containsKey("studentId")) {
            studentId = (String) payload.get("studentId");
        }

        if (studentId != null) {
            com.hexacore.backend.entity.User student = new com.hexacore.backend.entity.User();
            student.setId(studentId);
            doubt.setStudent(student);
        }

        // Map other properties
        if (payload.containsKey("question")) {
            doubt.setQuestion((String) payload.get("question"));
        }
        if (payload.containsKey("image_url")) {
            doubt.setImageUrl((String) payload.get("image_url"));
        }
        if (payload.containsKey("channel")) {
            doubt.setChannel((String) payload.get("channel"));
        }
        if (payload.containsKey("type")) {
            try {
                doubt.setType(Doubt.PostType.valueOf((String) payload.get("type")));
            } catch (Exception e) {
            }
        }
        if (payload.containsKey("code_snippet")) {
            doubt.setCodeSnippet((String) payload.get("code_snippet"));
        }
        if (payload.containsKey("poll_options")) {
            java.util.List<String> opts = (java.util.List<String>) payload.get("poll_options");
            java.util.List<com.hexacore.backend.entity.PollOption> pollEntities = new java.util.ArrayList<>();
            for (String optText : opts) {
                com.hexacore.backend.entity.PollOption po = new com.hexacore.backend.entity.PollOption();
                po.setOptionText(optText);
                po.setVotesCount(0);
                po.setDoubt(doubt); // Critical for Bidirectional Cascade Saving
                pollEntities.add(po);
            }
            doubt.setPollOptions(pollEntities);
        }

        return ResponseEntity.ok(doubtService.createDoubt(doubt));
    }

    @PutMapping("/{id}/status/{status}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Doubt> updateDoubtStatus(@PathVariable("id") String id,
            @PathVariable("status") Doubt.Status status) {
        try {
            return ResponseEntity.ok(doubtService.updateDoubtStatus(id, status));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping(params = "id")
    public ResponseEntity<Doubt> updateDoubt(@RequestParam("id") String id,
            @RequestBody java.util.Map<String, Object> payload) {
        return doubtService.getDoubtById(id).map(doubt -> {
            if (payload.containsKey("question")) {
                doubt.setQuestion((String) payload.get("question"));
            }
            if (payload.containsKey("image_url")) {
                doubt.setImageUrl((String) payload.get("image_url"));
            }
            if (payload.containsKey("code_snippet")) {
                doubt.setCodeSnippet((String) payload.get("code_snippet"));
            }
            // save will run an update since doubt has an existing ID
            return ResponseEntity.ok(doubtService.createDoubt(doubt));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping(params = "id")
    public ResponseEntity<java.util.Map<String, String>> deleteDoubt(@RequestParam("id") String id) {
        doubtService.deleteDoubt(id);
        return ResponseEntity.ok(java.util.Map.of("message", "Deleted successfully"));
    }

    @PatchMapping
    public ResponseEntity<Doubt> handlePatch(@RequestBody java.util.Map<String, Object> payload) {
        if ("upvote".equals(payload.get("action")) && payload.containsKey("id")) {
            String id = (String) payload.get("id");
            return doubtService.getDoubtById(id).map(doubt -> {
                doubt.setUpvotesCount(doubt.getUpvotesCount() + 1);
                return ResponseEntity.ok(doubtService.createDoubt(doubt));
            }).orElse(ResponseEntity.notFound().build());
        }
        return ResponseEntity.badRequest().build();
    }

    @PostMapping("/{id}/answers")
    public ResponseEntity<Answer> addAnswer(@PathVariable("id") String id,
            @RequestBody java.util.Map<String, Object> payload) {
        return doubtService.getDoubtById(id).map(doubt -> {
            Answer answer = new Answer();
            answer.setDoubt(doubt);

            if (payload.containsKey("expert_name")) {
                answer.setExpertName((String) payload.get("expert_name"));
            }
            if (payload.containsKey("answer_text")) {
                answer.setAnswerText((String) payload.get("answer_text"));
            }
            if (payload.containsKey("is_expert")) {
                answer.setIsExpert((Boolean) payload.get("is_expert"));
            }

            if (payload.containsKey("expert_id")) {
                com.hexacore.backend.entity.User user = new com.hexacore.backend.entity.User();
                user.setId((String) payload.get("expert_id"));
                answer.setAdmin(user);
            }

            return ResponseEntity.ok(answerRepository.save(answer));
        }).orElse(ResponseEntity.notFound().build());
    }
}
