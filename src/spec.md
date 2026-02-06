# Specification

## Summary
**Goal:** Build an academic attendance/performance portal with Internet Identity authentication, role-based routing (Faculty/Student), QR-based attendance sessions, and basic dashboards with consistent theming.

**Planned changes:**
- Add a cohesive, consistent visual theme (non-blue/purple primary palette) across all pages and shared UI patterns.
- Implement Internet Identity sign-in, role selection (Faculty/Student), persisted role per principal, and route guards.
- Create backend models/APIs for roles, student records, attendance sessions, and attendance scan records with faculty-only authorization where required and stable persistence.
- Build Faculty portal: create attendance sessions, render a QR code for the session, and provide a searchable/browsable student list with student detail view.
- Build Student portal: dashboard showing the student’s own details plus attendance-based performance/history, and an attendance scanner page with camera scanning + manual session-code fallback.
- Add navigation for role-relevant pages and sign-out back to the entry flow.
- Seed demo student data so Faculty and Student views show meaningful content on fresh deploy.

**User-visible outcome:** Users can sign in with Internet Identity, select/retain a Faculty or Student role, and access the appropriate dashboard. Faculty can generate QR codes for attendance sessions and browse student details; students can scan a QR (or enter a code) to mark attendance and view their own attendance/performance history.
