package backend.dto;

import backend.Model.enums.TaskStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class TaskDtos {

    // =========================
    // Create Task Request
    // =========================
    public record CreateTaskRequest(
            @NotBlank(message = "Task title is required")
            String title,

            String description,

            @NotBlank(message = "Assignee email is required")
            @Email(message = "Valid assignee email is required")
            String assigneeEmail,

            LocalDate deadline,
            String photoUrl,
            String photoDataUrl
    ) {
        public String effectivePhoto() {
            if (photoDataUrl != null && !photoDataUrl.isBlank()) {
                return photoDataUrl;
            }
            return photoUrl;
        }
    }


    // =========================
    // Update Task Status
    // =========================
    public record UpdateTaskStatusRequest(
            @NotNull(message = "Task status is required")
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
            String photoDataUrl,
            LocalDateTime createdAt,
            LocalDateTime completedAt
    ) {
    }
}
