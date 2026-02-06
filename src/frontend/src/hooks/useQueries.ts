import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type {
  UserProfile,
  DemographicInfo,
  ExtendedStudent,
  AttendanceSession,
  FacultyMember,
} from '../backend';
import { Principal } from '@dfinity/principal';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Student Registration
export function useRegisterStudent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (demographics: DemographicInfo) => {
      if (!actor) throw new Error('Actor not available');
      return actor.registerStudent(demographics);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      queryClient.invalidateQueries({ queryKey: ['studentDetails'] });
    },
  });
}

// Faculty Queries
export function useGetCallerFacultyDetails() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<FacultyMember | null>({
    queryKey: ['facultyDetails'],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerFacultyDetails();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetAllStudents() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<DemographicInfo[]>({
    queryKey: ['allStudents'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllStudents();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetStudentDetails(studentPrincipal: Principal | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ExtendedStudent | null>({
    queryKey: ['studentDetails', studentPrincipal?.toString()],
    queryFn: async () => {
      if (!actor || !studentPrincipal) return null;
      return actor.getStudentDetails(studentPrincipal);
    },
    enabled: !!actor && !actorFetching && !!studentPrincipal,
  });
}

// Student Queries
export function useGetAuthorizedStudentDetails() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ExtendedStudent | null>({
    queryKey: ['authorizedStudentDetails'],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getAuthorizedStudentsDetails();
    },
    enabled: !!actor && !actorFetching,
  });
}

// Attendance Session Queries
export function useCreateAttendanceSession() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ course, durationMinutes }: { course: string; durationMinutes: number }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createAttendanceSession(course, BigInt(durationMinutes));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeSessions'] });
    },
  });
}

export function useGetActiveAttendanceSessions() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<AttendanceSession[]>({
    queryKey: ['activeSessions'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getActiveAttendanceSessions();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useScanAttendance() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sessionId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.scanAttendance(sessionId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authorizedStudentDetails'] });
      queryClient.invalidateQueries({ queryKey: ['activeSessions'] });
    },
  });
}
