package com.kiranaai.task.dto;

import com.kiranaai.task.Task;
import com.kiranaai.task.TaskBucket;
import com.kiranaai.task.TaskPriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.UUID;

public final class TaskDtos {

    private TaskDtos() {
    }

    public record CreateTaskRequest(
            @NotBlank @Size(max = 300) String title,
            LocalDate dueOn,
            TaskPriority priority,
            TaskBucket bucket
    ) {
    }

    public record UpdateTaskRequest(
            @NotBlank @Size(max = 300) String title,
            LocalDate dueOn,
            TaskPriority priority,
            TaskBucket bucket,
            boolean done
    ) {
    }

    public record TaskResponse(
            UUID id,
            String title,
            LocalDate dueOn,
            TaskPriority priority,
            TaskBucket bucket,
            boolean done
    ) {
        public static TaskResponse from(Task t) {
            return new TaskResponse(t.getId(), t.getTitle(), t.getDueOn(), t.getPriority(),
                    t.getBucket(), t.isDone());
        }
    }
}
