package backend.service;

import backend.Model.AuthToken;
import backend.Model.Employee;
import backend.Model.enums.AccountStatus;
import backend.Model.enums.AuthTokenType;
import backend.Model.enums.Role;
import backend.dto.EmployeeDtos.CreateEmployeeRequest;
import backend.dto.EmployeeDtos.EmployeeResponse;
import backend.repository.AuthTokenRepository;
import backend.repository.EmployeeRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class EmployeeService {

    private static final int INVITE_VALID_HOURS = 48; // 48 hours for invitation links

    private final EmployeeRepository employeeRepository;
    private final AuthTokenRepository authTokenRepository;
    private final CurrentUserProvider currentUserProvider;
    private final PasswordEncoder passwordEncoder;

    public EmployeeService(
            EmployeeRepository employeeRepository,
            AuthTokenRepository authTokenRepository,
            CurrentUserProvider currentUserProvider,
            PasswordEncoder passwordEncoder) {

        this.employeeRepository = employeeRepository;
        this.authTokenRepository = authTokenRepository;
        this.currentUserProvider = currentUserProvider;
        this.passwordEncoder = passwordEncoder;
    }

    public List<EmployeeResponse> listMyTeam() {

        Employee manager =
                currentUserProvider.getCurrentEmployee();

        if (manager.getRole() != Role.MANAGER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only managers can view team"
            );
        }

        return employeeRepository
                .findByManagerId(manager.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public EmployeeResponse invite(
            CreateEmployeeRequest request) {

        Employee manager =
                currentUserProvider.getCurrentEmployee();

        if (manager.getRole() != Role.MANAGER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only managers can invite employees"
            );
        }

        boolean hasInitialPassword = request.password() != null && !request.password().trim().isEmpty();
        if (hasInitialPassword && request.password().trim().length() < 6) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Initial password must be at least 6 characters"
            );
        }

        String normalizedEmail = request.email().trim().toLowerCase();
        Optional<Employee> existingOpt = employeeRepository.findByEmailIgnoreCase(normalizedEmail);
        Employee employee;

        if (existingOpt.isPresent()) {
            Employee existing = existingOpt.get();

            // If existing employee is already on this manager's team and still INVITED, refresh invite
            if (existing.getStatus() == AccountStatus.INVITED &&
                existing.getManager() != null &&
                existing.getManager().getId().equals(manager.getId())) {

                employee = existing;
                employee.setName(request.name().trim());

                if (hasInitialPassword) {
                    employee.setPassword(passwordEncoder.encode(request.password().trim()));
                    employee.setStatus(AccountStatus.ACTIVE);
                }

                employeeRepository.save(employee);
                authTokenRepository.deleteByEmployeeIdAndType(employee.getId(), AuthTokenType.INVITE);

            } else {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "An account with this email already exists"
                );
            }
        } else {
            // Create new Employee
            employee = new Employee();
            employee.setName(request.name().trim());
            employee.setEmail(normalizedEmail);
            employee.setRole(Role.EMPLOYEE);
            employee.setManager(manager);
            employee.setLeaveBalance(18);

            if (hasInitialPassword) {
                employee.setPassword(passwordEncoder.encode(request.password().trim()));
                employee.setStatus(AccountStatus.ACTIVE);
            } else {
                // Temporary random unhashed string until activated via token
                employee.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
                employee.setStatus(AccountStatus.INVITED);
            }

            employeeRepository.save(employee);
        }

        // Always issue an invite/activation token
        AuthToken token = new AuthToken();
        token.setEmployee(employee);
        token.setToken(UUID.randomUUID().toString());
        token.setType(AuthTokenType.INVITE);
        token.setExpiresAt(LocalDateTime.now().plusHours(INVITE_VALID_HOURS));
        authTokenRepository.save(token);

        String inviteLink = "/set-password?token=" + token.getToken() + "&mode=invite";

        return new EmployeeResponse(
                employee.getId(),
                employee.getName(),
                employee.getEmail(),
                employee.getDestination(),
                employee.getLeaveBalance(),
                manager.getName(),
                employee.getStatus(),
                inviteLink,
                hasInitialPassword ? request.password().trim() : null
        );
    }

    private EmployeeResponse toResponse(Employee employee) {

        return new EmployeeResponse(
                employee.getId(),
                employee.getName(),
                employee.getEmail(),
                employee.getDestination(),
                employee.getLeaveBalance(),
                employee.getManager() != null
                        ? employee.getManager().getName()
                        : null,
                employee.getStatus(),
                null,
                null
        );
    }
}
