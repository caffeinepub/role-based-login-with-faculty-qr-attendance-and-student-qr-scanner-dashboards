import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface AttendanceRecord {
    status: Status;
    timestamp: Time;
    sessionId: string;
}
export interface AcademicRecord {
    gpa?: number;
    courses: Array<CourseEnrollment>;
}
export type Time = bigint;
export interface AttendanceSession {
    id: string;
    startTime: Time;
    endTime: Time;
    createdBy: Principal;
    course: string;
}
export interface FacultyMember {
    principal: Principal;
    courses: Array<string>;
    name: string;
    department: string;
}
export interface DemographicInfo {
    age?: bigint;
    name: string;
    email?: string;
    gender?: string;
    phone?: string;
}
export interface ExtendedStudent {
    principal: Principal;
    academicRecord: AcademicRecord;
    attendanceRecords: Array<AttendanceRecord>;
    demographicInfo: DemographicInfo;
}
export interface UserProfile {
    name: string;
    role?: ExtendedUserRole;
}
export interface CourseEnrollment {
    grade?: number;
    courseName: string;
}
export enum ExtendedUserRole {
    faculty = "faculty",
    student = "student"
}
export enum Status {
    present = "present",
    late = "late",
    absent = "absent"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createAttendanceSession(course: string, durationMinutes: bigint): Promise<string>;
    getActiveAttendanceSessions(): Promise<Array<AttendanceSession>>;
    getAllStudents(): Promise<Array<DemographicInfo>>;
    getAuthorizedStudentsDetails(): Promise<ExtendedStudent | null>;
    getCallerFacultyDetails(): Promise<FacultyMember | null>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getFacultyDetails(facultyPrincipal: Principal): Promise<FacultyMember | null>;
    getStudentDetails(studentPrincipal: Principal): Promise<ExtendedStudent | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    registerFaculty(targetPrincipal: Principal, name: string, department: string): Promise<void>;
    registerStudent(demographics: DemographicInfo): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    scanAttendance(sessionId: string): Promise<void>;
}
