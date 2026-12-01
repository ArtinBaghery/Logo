# CampusDesk | Student Management System

**CMPE214 educational project demo**. This browser prototype is separate from the original Windows C# + SQLite desktop project.

## Open the browser demo

If GitHub Pages is enabled for the **main** branch / root directory of this repository:

https://artinbaghery.github.io/Logo/student-management/

If the link is unavailable, open GitHub repository **Settings → Pages** and select **Deploy from a branch**, branch **main**, folder **/(root)**.

## Demo features

- Demo role switch: **Student** or **Admin** (no real password or authentication)
- Student overview, fictional personal details, course list, weekly timetable and grades
- Admin overview, fictional student records, course CRUD, grade CRUD
- Responsive dashboard and locally saved changes using `localStorage`
- No external API requests or connection to the university's SIS

**All names, IDs, emails and grades are fictional.** Do not enter confidential or real student information. Everything entered stays in the current browser unless browser settings or extensions sync it. To reset the demo, clear site storage for the page.

## Original C# desktop project

The separate desktop project uses **C# Windows Forms and SQLite** and is intended to run on Windows with .NET 8. The desktop source archive is available in the ChatGPT project handoff; it is **not** hosted by this static GitHub Pages demo.

GitHub Pages cannot host or execute a Windows `.exe` application or SQLite server.

## Suggested presentation flow

1. Open admin demo; show students, courses and grades.
2. Add a fictional student or course.
3. Sign out and open a demo student account to show student views.
4. Explain that the real course deliverable is the separate C# + SQLite application.

## Limitations

This is a frontend prototype for classroom presentation; it must not be used as a secure production student information system. It has no backend, no authorization, and no encryption.
