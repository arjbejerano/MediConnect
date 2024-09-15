import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Appointment, Doctor, WorkingHours } from "./types";
import { DOCTORS, seedAppointments } from "./data";

export type Role = "patient" | "doctor";

interface TelehealthState {
  role: Role;
  setRole: (r: Role) => void;

  doctors: Doctor[];
  appointments: Appointment[];

  addAppointment: (a: Appointment) => void;
  updateAppointmentStatus: (id: string, status: Appointment["status"]) => void;
  updateDoctorHours: (id: string, hours: WorkingHours) => void;

  /** Which doctor is currently "signed in" for the doctor dashboard */
  activeDoctorId: string;
  setActiveDoctorId: (id: string) => void;
}

const Ctx = createContext<TelehealthState | null>(null);

export function TelehealthProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>("patient");
  const [doctors, setDoctors] = useState<Doctor[]>(DOCTORS);
  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    seedAppointments(),
  );
  const [activeDoctorId, setActiveDoctorId] = useState<string>(DOCTORS[0].id);

  const addAppointment = useCallback(
    (a: Appointment) => setAppointments((prev) => [...prev, a]),
    [],
  );

  const updateAppointmentStatus = useCallback(
    (id: string, status: Appointment["status"]) =>
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a)),
      ),
    [],
  );

  const updateDoctorHours = useCallback(
    (id: string, hours: WorkingHours) =>
      setDoctors((prev) =>
        prev.map((d) => (d.id === id ? { ...d, hours } : d)),
      ),
    [],
  );

  const value = useMemo(
    () => ({
      role,
      setRole,
      doctors,
      appointments,
      addAppointment,
      updateAppointmentStatus,
      updateDoctorHours,
      activeDoctorId,
      setActiveDoctorId,
    }),
    [
      role,
      doctors,
      appointments,
      addAppointment,
      updateAppointmentStatus,
      updateDoctorHours,
      activeDoctorId,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTelehealth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useTelehealth must be used inside TelehealthProvider");
  return v;
}
