package backend.service;

import backend.Model.Employee;
import backend.dto.ProfileDtos.ChangePasswordRequest;
import backend.dto.ProfileDtos.ProfileResponse;
import backend.dto.ProfileDtos.UpdateProfileRequest;
import backend.repository.EmployeeRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class ProfileService {

    private final EmployeeRepository employeeRepository;
    private final CurrentUserProvider currentUserProvider;
    private final PasswordEncoder passwordEncoder;

    public ProfileService(
            EmployeeRepository employeeRepository,
            CurrentUserProvider currentUserProvider,
            PasswordEncoder passwordEncoder
    ) {
        this.employeeRepository = employeeRepository;
        this.currentUserProvider = currentUserProvider;
        this.passwordEncoder = passwordEncoder;
    }


    // =========================
    // Get Profile
    // =========================
    public ProfileResponse getCurrentProfile() {

        Employee current =
                currentUserProvider.getCurrentEmployee();

        return toResponse(current);
    }


    // =========================
    // Update Name / Profile
    // =========================
    public ProfileResponse updateProfile(
            UpdateProfileRequest request
    ) {

        Employee current =
                currentUserProvider.getCurrentEmployee();

        boolean updated = false;

        if (request.name() != null && !request.name().isBlank()) {
            current.setName(request.name());
            updated = true;
        }

        if (request.newPassword() != null && !request.newPassword().isBlank()) {
            if (request.currentPassword() == null || !passwordEncoder.matches(
                    request.currentPassword(),
                    current.getPassword()
            )) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Current password is incorrect"
                );
            }
            current.setPassword(passwordEncoder.encode(request.newPassword()));
            updated = true;
        }

        if (!updated) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No valid profile updates provided"
            );
        }

        employeeRepository.save(current);

        return toResponse(current);
    }


    // =========================
    // Change Password
    // =========================
    public ProfileResponse changePassword(
            ChangePasswordRequest request
    ) {

        Employee current =
                currentUserProvider.getCurrentEmployee();

        if (!passwordEncoder.matches(
                request.currentPassword(),
                current.getPassword()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Current password is incorrect"
            );
        }

        current.setPassword(
                passwordEncoder.encode(
                        request.newPassword()
                )
        );

        employeeRepository.save(current);

        return toResponse(current);
    }


    // =========================
    // Entity -> DTO
    // =========================
    private ProfileResponse toResponse(
            Employee employee
    ) {

        return new ProfileResponse(
                employee.getId(),
                employee.getName(),
                employee.getEmail(),
                employee.getRole(),
                employee.getDestination(),
                employee.getManager() != null
                        ? employee.getManager().getName()
                        : null,
                employee.getLeaveBalance()
        );
    }
}
