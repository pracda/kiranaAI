package com.kiranaai.task;

import com.kiranaai.common.error.ApiException;
import com.kiranaai.task.dto.TaskDtos.CreateTaskRequest;
import com.kiranaai.task.dto.TaskDtos.UpdateTaskRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @Transactional(readOnly = true)
    public List<Task> list(UUID businessId, TaskBucket bucket) {
        return bucket == null
                ? taskRepository.findByBusinessIdOrderByDoneAscDueOnAsc(businessId)
                : taskRepository.findByBusinessIdAndBucketOrderByDoneAscDueOnAsc(businessId, bucket);
    }

    @Transactional
    public Task create(UUID businessId, UUID userId, CreateTaskRequest req) {
        Task task = new Task();
        task.setBusinessId(businessId);
        task.setTitle(req.title().trim());
        task.setDueOn(req.dueOn());
        task.setPriority(req.priority() != null ? req.priority() : TaskPriority.NORMAL);
        task.setBucket(req.bucket() != null ? req.bucket() : TaskBucket.TODO);
        task.setDone(false);
        task.setCreatedBy(userId);
        return taskRepository.save(task);
    }

    @Transactional
    public Task update(UUID businessId, UUID taskId, UpdateTaskRequest req) {
        Task task = taskRepository.findByIdAndBusinessId(taskId, businessId)
                .orElseThrow(() -> ApiException.notFound("Task not found."));
        task.setTitle(req.title().trim());
        task.setDueOn(req.dueOn());
        task.setPriority(req.priority() != null ? req.priority() : TaskPriority.NORMAL);
        task.setBucket(req.bucket() != null ? req.bucket() : TaskBucket.TODO);
        task.setDone(req.done());
        return task;
    }
}
