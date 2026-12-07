package backend.dto;

import backend.Model.enums.AccountStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class EmployeeDtos {

    public record CreateEmployeeRequest(
            @NotBlank(message = "Full name is required")
            String name,

            @NotBlank(message = "Work email is required")
            @Email(message = "Valid email address is required")
            String email,

            String password
    ) {
    }

    public record EmployeeResponse(
            Long id,
            String name,
            String email,
            String destination,
            int leaveBalance,
            String managerName,
            AccountStatus status,
            String inviteLink,
            String temporaryPassword
    ) {
    }
}
