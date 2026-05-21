package com.hexacore.backend.repository;

import com.hexacore.backend.entity.PollVote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PollVoteRepository extends JpaRepository<PollVote, String> {
    Optional<PollVote> findByUserIdAndDoubtId(String userId, String doubtId);

    void deleteByDoubtId(String doubtId);
}
