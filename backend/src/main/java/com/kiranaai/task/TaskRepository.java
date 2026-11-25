package com.kiranaai.task;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TaskRepository extends JpaRepository<Task, UUID> {

    List<Task> findByBusinessIdOrderByDoneAscDueOnAsc(UUID businessId);

    List<Task> findByBusinessIdAndBucketOrderByDoneAscDueOnAsc(UUID businessId, TaskBucket bucket);

    Optional<Task> findByIdAndBusinessId(UUID id, UUID businessId);
}
