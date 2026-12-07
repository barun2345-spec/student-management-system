package com.example.studentmanagement.controller;

import com.example.studentmanagement.model.Student;
import com.example.studentmanagement.repository.StudentRepository;
import jakarta.validation.Valid;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/students")
public class StudentController {
    private final StudentRepository repository;
    public StudentController(StudentRepository repository) { this.repository = repository; }

    @GetMapping
    public List<Student> getAll(@RequestParam(required = false) String search) {
        return search == null || search.isBlank() ? repository.findAll() : repository.search(search.trim());
    }

    @GetMapping("/{id}")
    public Student getOne(@PathVariable Long id) { return findStudent(id); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Student create(@Valid @RequestBody Student student) {
        if (repository.existsByRollNo(student.getRollNo()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Roll number already exists");
        student.setId(null);
        return repository.save(student);
    }

    @PutMapping("/{id}")
    public Student update(@PathVariable Long id, @Valid @RequestBody Student input) {
        Student current = findStudent(id);
        boolean duplicate = repository.findAll().stream()
                .anyMatch(s -> !s.getId().equals(id) && s.getRollNo().equalsIgnoreCase(input.getRollNo()));
        if (duplicate) throw new ResponseStatusException(HttpStatus.CONFLICT, "Roll number already exists");
        current.setName(input.getName()); current.setRollNo(input.getRollNo());
        current.setGender(input.getGender()); current.setPhone(input.getPhone());
        current.setDateOfBirth(input.getDateOfBirth()); current.setClassName(input.getClassName());
        current.setEmail(input.getEmail());
        return repository.save(current);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { repository.delete(findStudent(id)); }

    private Student findStudent(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public String handleDuplicate() { return "A student with this roll number already exists"; }
}
