package backend.config;

import backend.Model.Employee;
import backend.Model.Notification;
import backend.Model.Task;
import backend.Model.enums.AccountStatus;
import backend.Model.enums.NotificationType;
import backend.Model.enums.Role;
import backend.Model.enums.TaskStatus;
import backend.repository.EmployeeRepository;
import backend.repository.NotificationRepository;
import backend.repository.TaskRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
@ConditionalOnProperty(name = "huddl.seed-demo", havingValue = "true", matchIfMissing = false)
public class DataInitializer implements CommandLineRunner {

    private final EmployeeRepository employeeRepository;
    private final TaskRepository taskRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(EmployeeRepository employeeRepository,
                           TaskRepository taskRepository,
                           NotificationRepository notificationRepository,
                           PasswordEncoder passwordEncoder) {
        this.employeeRepository = employeeRepository;
        this.taskRepository = taskRepository;
        this.notificationRepository = notificationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (employeeRepository.count() > 0) {
            return;
        }

        // Demo Manager
        Employee manager = new Employee();
        manager.setName("Alex Rivera");
        manager.setEmail("manager@huddl.com");
        manager.setPassword(passwordEncoder.encode("password123"));
        manager.setRole(Role.MANAGER);
        manager.setStatus(AccountStatus.ACTIVE);
        manager.setLeaveBalance(18);
        employeeRepository.save(manager);

        // Demo Employee
        Employee employee = new Employee();
        employee.setName("Sarah Chen");
        employee.setEmail("employee@huddl.com");
        employee.setPassword(passwordEncoder.encode("password123"));
        employee.setRole(Role.EMPLOYEE);
        employee.setManager(manager);
        employee.setStatus(AccountStatus.ACTIVE);
        employee.setLeaveBalance(16);
        employeeRepository.save(employee);

        // Demo Tasks
        Task task1 = new Task();
        task1.setTitle("Redesign customer onboarding flow");
        task1.setDescription("Improve conversion rate by simplifying the signup wizard.");
        task1.setAssignee(employee);
        task1.setAssignedBy(manager);
        task1.setStatus(TaskStatus.IN_PROGRESS);
        task1.setDeadline(LocalDate.now().plusDays(3));
        taskRepository.save(task1);

        Task task2 = new Task();
        task2.setTitle("Audit API response times for dashboard");
        task2.setDescription("Identify N+1 queries and optimize latency.");
        task2.setAssignee(employee);
        task2.setAssignedBy(manager);
        task2.setStatus(TaskStatus.TODO);
        task2.setDeadline(LocalDate.now().plusDays(7));
        taskRepository.save(task2);

        // Demo Notification
        Notification notif = new Notification();
        notif.setRecipient(employee);
        notif.setMessage("Welcome to Huddl! Your workspace is ready.");
        notif.setType(NotificationType.TASK);
        notif.setRead(false);
        notif.setCreatedAt(LocalDateTime.now());
        notificationRepository.save(notif);
    }
}
