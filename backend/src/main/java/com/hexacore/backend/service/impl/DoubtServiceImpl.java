package com.hexacore.backend.service.impl;

import com.hexacore.backend.entity.Doubt;
import com.hexacore.backend.entity.Doubt.Status;
import com.hexacore.backend.repository.DoubtRepository;
import com.hexacore.backend.repository.PollVoteRepository;
import com.hexacore.backend.service.DoubtService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class DoubtServiceImpl implements DoubtService {

    private final DoubtRepository doubtRepository;
    private final PollVoteRepository pollVoteRepository;

    @Override
    public Doubt createDoubt(Doubt doubt) {
        return doubtRepository.save(doubt);
    }

    @Override
    public List<Doubt> getAllDoubts(String channel, String userId) {
        List<Doubt> doubts;
        if (channel != null && !channel.isEmpty() && !channel.equals("all")) {
            doubts = doubtRepository.findByChannelOrderByCreatedAtDesc(channel);
        } else {
            doubts = doubtRepository.findAllByOrderByCreatedAtDesc();
        }

        // Let's attempt to grab the logged-in user from Security Context if userId is
        // not provided here
        String currentUser = userId;
        if (currentUser == null) {
            Object principal = org.springframework.security.core.context.SecurityContextHolder.getContext()
                    .getAuthentication().getPrincipal();
            if (principal instanceof org.springframework.security.core.userdetails.UserDetails) {
                // To get actual ID, we would need UserRepository, but let's assume the frontend
                // passes userId correctly if it wants votes
            }
        }

        if (currentUser != null && !currentUser.isEmpty()) {
            doubts.forEach(d -> {
                if (d.getType() == Doubt.PostType.poll) {
                    pollVoteRepository.findByUserIdAndDoubtId(currentUser, d.getId())
                            .ifPresent(vote -> d.setUserVote(vote.getOption().getId()));
                }
            });
        }
        return doubts;
    }

    @Override
    public Optional<Doubt> getDoubtById(String id) {
        return doubtRepository.findById(id);
    }

    @Override
    public List<Doubt> getDoubtsByStudent(String studentId) {
        List<Doubt> doubts = doubtRepository.findByStudentIdOrderByCreatedAtDesc(studentId);
        doubts.forEach(d -> {
            if (d.getType() == Doubt.PostType.poll) {
                pollVoteRepository.findByUserIdAndDoubtId(studentId, d.getId())
                        .ifPresent(vote -> d.setUserVote(vote.getOption().getId()));
            }
        });
        return doubts;
    }

    @Override
    public List<Doubt> getDoubtsByStatus(Status status) {
        return doubtRepository.findByStatusOrderByCreatedAtAsc(status);
    }

    @Override
    public Doubt updateDoubtStatus(String id, Status status) {
        return doubtRepository.findById(id).map(doubt -> {
            doubt.setStatus(status);
            return doubtRepository.save(doubt);
        }).orElseThrow(() -> new RuntimeException("Doubt not found with id " + id));
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public void deleteDoubt(String id) {
        pollVoteRepository.deleteByDoubtId(id);
        doubtRepository.deleteById(id);
    }
}
