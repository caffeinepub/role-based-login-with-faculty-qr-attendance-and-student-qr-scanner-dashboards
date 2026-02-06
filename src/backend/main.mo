import Array "mo:core/Array";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import List "mo:core/List";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Models - Extended
  type Time = Int;

  public type ExtendedUserRole = {
    #faculty;
    #student;
  };

  public type DemographicInfo = {
    name : Text;
    gender : ?Text;
    age : ?Nat;
    email : ?Text;
    phone : ?Text;
  };

  public type AcademicRecord = {
    gpa : ?Float;
    courses : [CourseEnrollment];
  };

  public type CourseEnrollment = {
    courseName : Text;
    grade : ?Float;
  };

  public type ExtendedStudent = {
    principal : Principal;
    demographicInfo : DemographicInfo;
    academicRecord : AcademicRecord;
    attendanceRecords : [AttendanceRecord];
  };

  public type FacultyMember = {
    principal : Principal;
    name : Text;
    department : Text;
    courses : [Text];
  };

  public type AttendanceSession = {
    id : Text;
    course : Text;
    startTime : Time;
    endTime : Time;
    createdBy : Principal;
  };

  public type AttendanceRecord = {
    sessionId : Text;
    timestamp : Time;
    status : Status;
  };

  public type Status = {
    #present;
    #absent;
    #late;
  };

  public type UserProfile = {
    name : Text;
    role : ?ExtendedUserRole;
  };

  module AttendanceSession {
    public func compare(session1 : AttendanceSession, session2 : AttendanceSession) : Order.Order {
      Text.compare(session1.id, session2.id);
    };
  };

  // State
  let studentRecords = Map.empty<Principal, ExtendedStudent>();
  let facultyRecords = Map.empty<Principal, FacultyMember>();
  let attendanceSessions = Map.empty<Text, AttendanceSession>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Key comparison functions for sorting
  module DemographicInfo {
    public func compare(demo1 : DemographicInfo, demo2 : DemographicInfo) : Order.Order {
      switch (Text.compare(demo1.name, demo2.name)) {
        case (#equal) { Runtime.trap("Duplicate names not allowed") };
        case (order) { order };
      };
    };
  };

  module CourseEnrollment {
    public func compare(course1 : CourseEnrollment, course2 : CourseEnrollment) : Order.Order {
      Text.compare(course1.courseName, course2.courseName);
    };
  };

  module Int {
    public func compare(x : Int, y : Int) : Order.Order {
      if (x < y) { #less } else if (x > y) { #greater } else { #equal };
    };
  };

  module AttendanceRecord {
    public func compareByTime(record1 : AttendanceRecord, record2 : AttendanceRecord) : Order.Order {
      Int.compare(record1.timestamp, record2.timestamp);
    };
  };

  // User Profile Management (required by frontend)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      return null;
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      return null;
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Role assignment - on registration
  // Faculty registration requires admin approval (only existing admins can create faculty)
  public shared ({ caller }) func registerFaculty(targetPrincipal : Principal, name : Text, department : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can register faculty");
    };

    let role : AccessControl.UserRole = #admin;
    AccessControl.assignRole(accessControlState, caller, targetPrincipal, role);

    let facultyMember : FacultyMember = {
      principal = targetPrincipal;
      name;
      department;
      courses = [];
    };
    facultyRecords.add(targetPrincipal, facultyMember);

    let profile : UserProfile = {
      name;
      role = ?#faculty;
    };
    userProfiles.add(targetPrincipal, profile);
  };

  // Student self-registration (anyone can register as student)
  public shared ({ caller }) func registerStudent(demographics : DemographicInfo) : async () {
    // Check if already registered
    switch (studentRecords.get(caller)) {
      case (?_) { Runtime.trap("Already registered as student") };
      case (null) {};
    };

    let role : AccessControl.UserRole = #user;
    AccessControl.assignRole(accessControlState, caller, caller, role);

    let student : ExtendedStudent = {
      principal = caller;
      demographicInfo = demographics;
      academicRecord = { gpa = null; courses = [] };
      attendanceRecords = [];
    };
    studentRecords.add(caller, student);

    let profile : UserProfile = {
      name = demographics.name;
      role = ?#student;
    };
    userProfiles.add(caller, profile);
  };

  // Attendance Session Management (Faculty/Admin only)
  public shared ({ caller }) func createAttendanceSession(course : Text, durationMinutes : Int) : async Text {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only faculty can create sessions");
    };

    // Verify caller is actually a faculty member
    switch (facultyRecords.get(caller)) {
      case (null) {
        Runtime.trap("Unauthorized: Caller is not registered as faculty");
      };
      case (?_) {};
    };

    let sessionId = Time.now().toText() # "." # course # "." # caller.toText();
    let endTime = Time.now() + (durationMinutes * 60 * 1_000_000_000);

    let session : AttendanceSession = {
      id = sessionId;
      course;
      startTime = Time.now();
      endTime;
      createdBy = caller;
    };
    attendanceSessions.add(sessionId, session);
    sessionId;
  };

  // Student Attendance Scanning (Students only)
  public shared ({ caller }) func scanAttendance(sessionId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only students can scan attendance");
    };

    // Verify caller is a registered student
    let student = switch (studentRecords.get(caller)) {
      case (null) { Runtime.trap("Unauthorized: Caller is not registered as student") };
      case (?s) { s };
    };

    let session = switch (attendanceSessions.get(sessionId)) {
      case (null) { Runtime.trap("Invalid session ID") };
      case (?s) { s };
    };

    if (Time.now() > session.endTime) {
      Runtime.trap("Session expired");
    };

    let attendanceRecord : AttendanceRecord = {
      sessionId;
      timestamp = Time.now();
      status = #present;
    };

    let updatedRecords = student.attendanceRecords.concat([attendanceRecord]);
    let updatedStudent = { student with attendanceRecords = updatedRecords };
    studentRecords.add(caller, updatedStudent);
  };

  // Get Attendance Sessions (authenticated users only - both faculty and students)
  public query ({ caller }) func getActiveAttendanceSessions() : async [AttendanceSession] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      return [];
    };

    let now = Time.now();
    attendanceSessions
      .values()
      .filter(func(session) { session.endTime >= now })
      .toArray()
      .sort();
  };

  // View Student Details (Faculty/Admin only)
  public query ({ caller }) func getStudentDetails(studentPrincipal : Principal) : async ?ExtendedStudent {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      return null;
    };

    studentRecords.get(studentPrincipal);
  };

  // Get all students (Faculty/Admin only)
  public query ({ caller }) func getAllStudents() : async [DemographicInfo] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      return [];
    };

    studentRecords
      .values()
      .map(func(student) { student.demographicInfo })
      .toArray()
      .sort();
  };

  // Get Student's Own Details (Student only - own data)
  public query ({ caller }) func getAuthorizedStudentsDetails() : async ?ExtendedStudent {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      return null;
    };

    studentRecords.get(caller);
  };

  // Get Faculty Member Details (for profile display)
  public query ({ caller }) func getFacultyDetails(facultyPrincipal : Principal) : async ?FacultyMember {
    // Faculty can view their own details, admins can view any faculty
    if (caller != facultyPrincipal and not AccessControl.isAdmin(accessControlState, caller)) {
      return null;
    };

    facultyRecords.get(facultyPrincipal);
  };

  // Get caller's own faculty details
  public query ({ caller }) func getCallerFacultyDetails() : async ?FacultyMember {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      return null;
    };

    facultyRecords.get(caller);
  };
};
