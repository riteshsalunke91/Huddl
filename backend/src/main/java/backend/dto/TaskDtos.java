package backend.dto;

import backend.Model.enums.TaskStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class TaskDtos {

    // =========================
    // Create Task Request
    // =========================
    public record CreateTaskRequest(
            String title,
            String description,
            String assigneeEmail,
            LocalDate deadline,
            String photoUrl
    ) {
    }


    // =========================
    // Update Task Status
    // =========================
    public record UpdateTaskStatusRequest(
            TaskStatus status
    ) {
    }


    // =========================
    // Task Response
    // =========================
    public record TaskResponse(
            Long id,
            String title,
            String description,
            String assigneeName,
            String assigneeEmail,
            TaskStatus status,
            LocalDate deadline,
            String photoUrl,
            LocalDateTime createdAt,
            LocalDateTime completedAt
    ) {
    }
}