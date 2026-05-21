package com.hexacore.backend.service;

import com.hexacore.backend.entity.Doubt;
import com.hexacore.backend.entity.Doubt.Status;

import java.util.List;
import java.util.Optional;

public interface DoubtService {
    Doubt createDoubt(Doubt doubt);

    List<Doubt> getAllDoubts(String channel, String userId);

    Optional<Doubt> getDoubtById(String id);

    List<Doubt> getDoubtsByStudent(String studentId);

    List<Doubt> getDoubtsByStatus(Status status);

    Doubt updateDoubtStatus(String id, Status status);

    void deleteDoubt(String id);
}
