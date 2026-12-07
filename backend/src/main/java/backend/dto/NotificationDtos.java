package backend.dto;

import backend.Model.enums.NotificationType;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public class NotificationDtos {

    public record NotificationResponse(
            Long id,
            String message,
            NotificationType type,
            boolean read,
            LocalDateTime createdAt
    ) {
    }

    public record UpdateReadRequest(
            @NotNull(message = "Read state is required")
            Boolean read
    ) {
    }
}
