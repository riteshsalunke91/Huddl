package backend.service;

import backend.Model.AuthToken;
import backend.Model.Employee;
import backend.Model.enums.AccountStatus;
import backend.Model.enums.AuthTokenType;
import backend.Model.enums.Role;
import backend.dto.AuthDtos.*;
import backend.repository.AuthTokenRepository;
import backend.repository.EmployeeRepository;
import backend.security.JwtUtil;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@Transactional
public class AuthService {

    private static final int TOKEN_VALID_HOURS = 24;

    private final EmployeeRepository employeeRepository;
    private final AuthTokenRepository authTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(EmployeeRepository employeeRepository,
                       AuthTokenRepository authTokenRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil) {
        this.employeeRepository = employeeRepository;
        this.authTokenRepository = authTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    // Login
    public LoginResponse login(LoginRequest request) {

        String normalizedEmail = request.email().trim().toLowerCase();

        Employee employee = employeeRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() ->
                        new BadCredentialsException("Invalid email or password"));

        if (employee.getStatus() == AccountStatus.INVITED) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "This account hasn't been activated yet. Please set your password first."
            );
        }

        if (!passwordEncoder.matches(request.password(), employee.getPassword())) {
            throw new BadCredentialsException("Invalid email or password");
        }

        String token = jwtUtil.generateToken(employee);

        return new LoginResponse(token);
    }

    // Signup
    public LoginResponse signup(SignupRequest request) {

        String normalizedEmail = request.email().trim().toLowerCase();

        if (employeeRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already exists."
            );
        }

        Role requestedRole = request.role() != null ? request.role() : Role.MANAGER;
        Employee manager = null;

        if (requestedRole == Role.EMPLOYEE && request.managerEmail() != null && !request.managerEmail().isBlank()) {
            String mgrEmail = request.managerEmail().trim().toLowerCase();
            Employee foundManager = employeeRepository.findByEmailIgnoreCase(mgrEmail)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "No HR Manager account found with email: " + mgrEmail
                    ));

            if (foundManager.getRole() != Role.MANAGER) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Provided manager email does not belong to an HR Manager account."
                );
            }
            manager = foundManager;
        }

        Employee employee = new Employee();

        employee.setName(request.name().trim());
        employee.setEmail(normalizedEmail);
        employee.setPassword(passwordEncoder.encode(request.password()));
        employee.setRole(requestedRole);
        employee.setManager(manager);
        employee.setLeaveBalance(18);
        employee.setStatus(AccountStatus.ACTIVE);

        employeeRepository.save(employee);

        String token = jwtUtil.generateToken(employee);

        return new LoginResponse(token);
    }

    // Forgot Password
    public ForgotPasswordResponse forgotPassword(ForgotPasswordRequest request) {

        final String[] devResetLink = new String[1];
        String normalizedEmail = request.email().trim().toLowerCase();

        employeeRepository.findByEmailIgnoreCase(normalizedEmail).ifPresent(employee -> {

            if (employee.getStatus() == AccountStatus.INVITED) {
                return;
            }

            authTokenRepository.deleteByEmployeeIdAndType(
                    employee.getId(),
                    AuthTokenType.RESET
            );

            AuthToken token = new AuthToken();
            token.setEmployee(employee);
            token.setToken(UUID.randomUUID().toString());
            token.setType(AuthTokenType.RESET);
            token.setExpiresAt(LocalDateTime.now().plusHours(TOKEN_VALID_HOURS));

            authTokenRepository.save(token);

            devResetLink[0] = "/set-password?token=" + token.getToken() + "&mode=reset";
        });

        return new ForgotPasswordResponse(
                "If that email exists, a reset link has been sent.",
                devResetLink[0]
        );
    }

    // Set Password / Reset Password
    public void setPassword(SetPasswordRequest request) {

        AuthToken authToken = authTokenRepository.findByToken(request.token())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Invalid or expired token."
                        ));

        if (authToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            authTokenRepository.delete(authToken);

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Token has expired."
            );
        }

        Employee employee = authToken.getEmployee();

        employee.setPassword(passwordEncoder.encode(request.password()));
        employee.setStatus(AccountStatus.ACTIVE);

        employeeRepository.save(employee);

        authTokenRepository.delete(authToken);
    }
}
