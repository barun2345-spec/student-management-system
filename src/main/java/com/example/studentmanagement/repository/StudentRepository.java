package com.example.studentmanagement.repository;

import com.example.studentmanagement.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {
    boolean existsByRollNo(String rollNo);
    @Query("select s from Student s where lower(s.name) like lower(concat('%', :q, '%')) " +
           "or lower(s.rollNo) like lower(concat('%', :q, '%')) " +
           "or lower(s.className) like lower(concat('%', :q, '%'))")
    List<Student> search(@Param("q") String q);
}
