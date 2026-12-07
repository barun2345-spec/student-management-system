CREATE DATABASE IF NOT EXISTS student_management;
USE student_management;

-- Spring Data JPA creates/updates this table automatically on application startup.
-- This SQL is provided as a reference for database design.
CREATE TABLE IF NOT EXISTS students (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    roll_no VARCHAR(30) NOT NULL UNIQUE,
    gender VARCHAR(20) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    date_of_birth DATE NOT NULL,
    class_name VARCHAR(50) NOT NULL,
    email VARCHAR(120)
);
