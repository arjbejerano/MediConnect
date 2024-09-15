// Domain types for the telehealth prototype.

export type Specialty =
  | "Cardiology"
  | "General Practice"
  | "Pediatrics"
  | "Dermatology"
  | "Neurology";

export type AppointmentStatus =
  | "Upcoming"
  | "In Progress"
  | "Completed"
  | "Cancelled";

export interface WorkingHours {
  /** 24h "HH:mm" */
  start: string;
  end: string;
  /** Optional lunch break window */
  lunchStart?: string;
  lunchEnd?: string;
  /** Weekday numbers (0=Sun..6=Sat) the doctor works */
  workingDays: number[];
  /** ISO date strings ("yyyy-MM-dd") flagged as Out of Office */
  outOfOffice: string[];
}

export interface Doctor {
  id: string;
  name: string;
  specialty: Specialty;
  avatarColor: string; // tailwind class or hex fragment for the avatar
  bio: string;
  hours: WorkingHours;
}

export interface TimeSlot {
  /** ISO string for the slot start (local time) */
  startISO: string;
  /** "HH:mm" convenience label */
  label: string;
}

export interface IntakeForm {
  reason: string;
  symptoms: string;
  history: string[]; // e.g. ["Hypertension", "Diabetes"]
  medications?: string;
  allergies?: string;
}

export interface Appointment {
  id: string;
  doctorId: string;
  patientName: string;
  patientEmail: string;
  startISO: string; // 30-minute slot start
  status: AppointmentStatus;
  intake: IntakeForm;
  createdAt: string;
}
