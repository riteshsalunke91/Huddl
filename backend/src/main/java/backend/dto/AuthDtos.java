package backend.dto;

import backend.Model.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record LoginRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Valid email address is required")
            String email,

            @NotBlank(message = "Password is required")
            String password
    ) {
    }

    public record LoginResponse(
            String token
    ) {
    }

    public record SignupRequest(
            @NotBlank(message = "Full name is required")
            String name,

            @NotBlank(message = "Work email is required")
            @Email(message = "Valid email address is required")
            String email,

            @NotBlank(message = "Password is required")
            @Size(min = 6, message = "Password must be at least 6 characters")
            String password,

            Role role,

            String managerEmail
    ) {
    }

    public record ForgotPasswordRequest(
            @NotBlank(message = "Work email is required")
            @Email(message = "Valid email address is required")
            String email
    ) {
    }

    public record ForgotPasswordResponse(
            String message,
            String devResetLink
    ) {
    }

    public record SetPasswordRequest(
            @NotBlank(message = "Token is required")
            String token,

            @NotBlank(message = "Password is required")
            @Size(min = 6, message = "Password must be at least 6 characters")
            String password
    ) {
    }
}
