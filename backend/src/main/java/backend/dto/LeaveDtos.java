package backend.dto;

import backend.Model.enums.LeaveStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public class LeaveDtos {

    public record ApplyLeaveRequest(
            @NotNull(message = "Start date is required")
            LocalDate startDate,

            @NotNull(message = "End date is required")
            LocalDate endDate,

            @NotBlank(message = "Reason is required")
            String reason
    ) {
    }


    public record DecideLeaveRequest(
            @NotNull(message = "Decision status is required")
            LeaveStatus status
    ) {
    }


    public record LeaveResponse(
            Long id,
            String employeeName,
            LocalDate startDate,
            LocalDate endDate,
            String reason,
            LeaveStatus status
    ) {
    }


    public record LeaveBalanceResponse(
            int taken,
            int remaining
    ) {
    }
}
