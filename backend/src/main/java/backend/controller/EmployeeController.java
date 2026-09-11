package backend.controller;

import backend.dto.EmployeeDtos;
import backend.dto.EmployeeDtos.EmployeeResponse;
import backend.service.EmployeeService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/employees")
@CrossOrigin(origins = "/http://localhost:5173/")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @GetMapping
    public ResponseEntity<List<EmployeeResponse>> listMyTeam() {
        return ResponseEntity.ok(employeeService.listMyTeam());
    }

    @PostMapping
    public ResponseEntity<EmployeeResponse> invite(@Valid @RequestBody  EmployeeDtos.CreateEmployeeRequest request) {
        return ResponseEntity.ok(employeeService.invite(request));
    }

    
}
