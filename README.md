# Student Management System (AttendX)

A full-stack student-record management project based on the stack in the supplied reference image.

## Technology stack
- **Frontend:** HTML5, CSS3, JavaScript
- **Backend:** Java 17, Spring Boot 3.4, Spring Web
- **Database:** MySQL
- **API:** REST endpoints
- **ORM:** Spring Data JPA / Hibernate
- **Tools:** IntelliJ IDEA or Spring Tool Suite, Postman, MySQL Workbench

## Features included
- Admin-style dashboard with student and class summary cards
- Student list with name, roll number, gender, phone, date of birth, class and email
- Add, view, edit and delete student records (CRUD)
- Search by student name, roll number or class
- Form validation and duplicate roll-number protection
- Responsive layout for desktop and mobile

The sidebar also shows planned Classes, Teachers, Subjects, Exams and Notices modules. Those modules are placeholders in this first version; the working backend is the Students module.

## Requirements
1. JDK 17 or later
2. Maven 3.8+
3. MySQL 8+

## Database setup
Create the database in MySQL:

```sql
CREATE DATABASE student_management;
```

The application uses Spring Data JPA with `spring.jpa.hibernate.ddl-auto=update`, so the `students` table is created automatically when the application starts.

Default local connection settings are in `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/student_management?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=root
```

Change the username/password to match your local MySQL installation. You can also override them with environment variables `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`.

## Run the project
1. Start MySQL.
2. Open the project folder in IntelliJ IDEA / Spring Tool Suite as a Maven project.
3. Update database credentials in `application.properties` if required.
4. Run `StudentManagementApplication.java`, or run from the project root:

```bash
mvn spring-boot:run
```

5. Open **http://localhost:8080** in your browser.

The frontend is served by Spring Boot from `src/main/resources/static`, so no separate frontend server is needed.

## REST API
Base URL: `/api/students`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/students` | Get all students |
| GET | `/api/students?search=varun` | Search by name, roll number or class |
| GET | `/api/students/{id}` | Get one student |
| POST | `/api/students` | Add a student |
| PUT | `/api/students/{id}` | Update a student |
| DELETE | `/api/students/{id}` | Delete a student |

### Example POST body

```json
{
  "name": "Varun Kumar",
  "rollNo": "STU-001",
  "gender": "Male",
  "phone": "9876543210",
  "dateOfBirth": "2005-05-12",
  "className": "B.Tech - ECE",
  "email": "varun@example.com"
}
```

`dateOfBirth` must use `YYYY-MM-DD`. Roll numbers must be unique. Required fields are name, roll number, gender, phone, date of birth and class name.

## Suggested viva explanation
This project is a Student Management System. The frontend is made with HTML, CSS and JavaScript. It provides an admin dashboard where an administrator can add, view, search, update and delete student records. The frontend sends HTTP requests to REST APIs created using Spring Boot. The controller receives each request and uses the Spring Data JPA repository to communicate with the MySQL database. JPA maps the Student Java class to the students table, which reduces the need to write SQL queries for basic CRUD operations. The application validates input and prevents duplicate roll numbers. The project follows a simple layered structure: model, repository and controller.

## Project structure

```text
student-management-system/
├── pom.xml
├── README.md
└── src/main/
    ├── java/com/example/studentmanagement/
    │   ├── StudentManagementApplication.java
    │   ├── controller/StudentController.java
    │   ├── model/Student.java
    │   └── repository/StudentRepository.java
    └── resources/
        ├── application.properties
        └── static/
            ├── index.html
            ├── styles.css
            └── app.js
```
