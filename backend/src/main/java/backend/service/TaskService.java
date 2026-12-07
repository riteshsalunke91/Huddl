package backend.service;

import backend.Model.Employee;
import backend.Model.Task;
import backend.Model.enums.NotificationType;
import backend.Model.enums.Role;
import backend.Model.enums.TaskStatus;
import backend.dto.TaskDtos.CreateTaskRequest;
import backend.dto.TaskDtos.TaskResponse;
import backend.dto.TaskDtos.UpdateTaskStatusRequest;
import backend.repository.EmployeeRepository;
import backend.repository.TaskRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class TaskService {

    private final TaskRepository taskRepository;
    private final EmployeeRepository employeeRepository;
    private final CurrentUserProvider currentUserProvider;
    private final NotificationService notificationService;

    public TaskService(
            TaskRepository taskRepository,
            EmployeeRepository employeeRepository,
            CurrentUserProvider currentUserProvider,
            NotificationService notificationService
    ) {
        this.taskRepository = taskRepository;
        this.employeeRepository = employeeRepository;
        this.currentUserProvider = currentUserProvider;
        this.notificationService = notificationService;
    }


    // ==========================================
    // List tasks for current user
    // ==========================================
    public List<TaskResponse> listForCurrentUser() {

        Employee current =
                currentUserProvider.getCurrentEmployee();

        List<Task> tasks;

        if (current.getRole() == Role.MANAGER) {
            tasks = taskRepository.findByAssignedById(
                    current.getId()
            );
        } else {
            tasks = taskRepository.findByAssigneeId(
                    current.getId()
            );
        }

        return tasks.stream()
                .map(this::toResponse)
                .toList();
    }


    // ==========================================
    // Create Task
    // ==========================================
    public TaskResponse create(CreateTaskRequest request) {

        Employee manager =
                currentUserProvider.getCurrentEmployee();

        // Only manager can create task
        if (manager.getRole() != Role.MANAGER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only managers can assign tasks"
            );
        }

        // Find employee
        Employee assignee =
                employeeRepository
                        .findByEmailIgnoreCase(request.assigneeEmail().trim())
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "No employee found with that email"
                                )
                        );

        // Check employee belongs to manager
        if (assignee.getManager() == null ||
                !assignee.getManager()
                        .getId()
                        .equals(manager.getId())
        ) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only assign tasks to your own team"
            );
        }

        // Create task
        Task task = new Task();
        task.setTitle(request.title());
        task.setDescription(request.description());
        task.setAssignee(assignee);
        task.setAssignedBy(manager);
        task.setStatus(TaskStatus.TODO);
        task.setDeadline(request.deadline());
        task.setPhotoUrl(request.effectivePhoto());

        taskRepository.save(task);

        // Notification
        notificationService.notify(
                assignee.getId(),
                "You were assigned \"" + task.getTitle() + "\"",
                NotificationType.TASK
        );

        return toResponse(task);
    }


    // ==========================================
    // Update Task Status
    // ==========================================
    public TaskResponse updateStatus(
            Long taskId,
            UpdateTaskStatusRequest request
    ) {

        Employee current =
                currentUserProvider.getCurrentEmployee();

        Task task =
                taskRepository.findById(taskId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Task not found"
                                )
                        );

        boolean isOwner =
                task.getAssignee() != null &&
                task.getAssignee()
                        .getId()
                        .equals(current.getId());

        boolean isAssigningManager =
                task.getAssignedBy() != null &&
                task.getAssignedBy()
                        .getId()
                        .equals(current.getId());

        if (!isOwner && !isAssigningManager) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only update your own tasks"
            );
        }

        task.setStatus(request.status());

        if (request.status() == TaskStatus.DONE) {
            task.setCompletedAt(LocalDateTime.now());
        } else {
            task.setCompletedAt(null);
        }

        taskRepository.save(task);

        return toResponse(task);
    }


    // ==========================================
    // Convert Entity -> DTO
    // ==========================================
    private TaskResponse toResponse(Task task) {

        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getAssignee() != null
                        ? task.getAssignee().getName()
                        : null,
                task.getAssignee() != null
                        ? task.getAssignee().getEmail()
                        : null,
                task.getStatus(),
                task.getDeadline(),
                task.getPhotoUrl(),
                task.getPhotoUrl(),
                task.getCreatedAt(),
                task.getCompletedAt()
        );
    }
}
