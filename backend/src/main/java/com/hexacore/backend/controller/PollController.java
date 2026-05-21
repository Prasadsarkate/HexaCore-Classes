package com.hexacore.backend.controller;

import com.hexacore.backend.entity.PollVote;
import com.hexacore.backend.repository.PollOptionRepository;
import com.hexacore.backend.repository.PollVoteRepository;
import com.hexacore.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/poll_actions")

@RequiredArgsConstructor
public class PollController {

    private final PollVoteRepository pollVoteRepository;
    private final PollOptionRepository pollOptionRepository;
    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<?> voteInPoll(@RequestBody Map<String, String> payload) {
        String doubtId = payload.get("doubt_id");
        String optionId = payload.get("option_id");

        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!(principal instanceof UserDetails)) {
            return ResponseEntity.status(401).build();
        }

        String email = ((UserDetails) principal).getUsername();
        com.hexacore.backend.entity.User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            return ResponseEntity.status(401).build();
        }

        String userId = user.getId();

        Optional<PollVote> existingVote = pollVoteRepository.findByUserIdAndDoubtId(userId, doubtId);

        if (existingVote.isPresent()) {
            PollVote vote = existingVote.get();
            if (!vote.getOption().getId().equals(optionId)) {
                // Remove vote from old option
                pollOptionRepository.findById(vote.getOption().getId()).ifPresent(opt -> {
                    opt.setVotesCount(Math.max(0, opt.getVotesCount() - 1));
                    pollOptionRepository.save(opt);
                });
                pollOptionRepository.findById(optionId).ifPresent(opt -> {
                    vote.setOption(opt);
                });
                pollVoteRepository.save(vote);
                // Add vote to new option
                pollOptionRepository.findById(optionId).ifPresent(opt -> {
                    opt.setVotesCount(opt.getVotesCount() + 1);
                    pollOptionRepository.save(opt);
                });
            }
        } else {
            PollVote newVote = new PollVote();
            newVote.setUserId(userId);

            com.hexacore.backend.repository.DoubtRepository doubtRepo = org.springframework.web.context.support.WebApplicationContextUtils
                    .getRequiredWebApplicationContext(
                            ((org.springframework.web.context.request.ServletRequestAttributes) java.util.Objects
                                    .requireNonNull(org.springframework.web.context.request.RequestContextHolder
                                            .getRequestAttributes()))
                                    .getRequest().getServletContext())
                    .getBean(com.hexacore.backend.repository.DoubtRepository.class);

            doubtRepo.findById(doubtId).ifPresent(dRef -> {
                newVote.setDoubt(dRef);
                pollOptionRepository.findById(optionId).ifPresent(opt -> {
                    newVote.setOption(opt);
                    pollVoteRepository.save(newVote);

                    opt.setVotesCount(opt.getVotesCount() + 1);
                    pollOptionRepository.save(opt);
                });
            });
        }

        return ResponseEntity.ok().build();
    }
}
