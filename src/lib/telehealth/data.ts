import type { Doctor, Appointment } from "./types";
import { addDays, format } from "date-fns";

export const SPECIALTIES = [
  "Cardiology",
  "General Practice",
  "Pediatrics",
  "Dermatology",
  "Neurology",
] as const;

export const MEDICAL_HISTORY_OPTIONS = [
  "Hypertension",
  "Diabetes",
  "Asthma",
  "Heart Disease",
  "Allergies",
  "Cancer (history)",
  "Kidney Disease",
  "Thyroid Disorder",
];

export const DOCTORS: Doctor[] = [
  {
    id: "doc-1",
    name: "Dr. Amelia Chen",
    specialty: "Cardiology",
    avatarColor: "bg-rose-500",
    bio: "Board-certified cardiologist with 12 years of experience in preventive cardiology.",
    hours: {
      start: "09:00",
      end: "17:00",
      lunchStart: "12:00",
      lunchEnd: "13:00",
      workingDays: [1, 2, 3, 4, 5],
      outOfOffice: [],
    },
  },
  {
    id: "doc-2",
    name: "Dr. Marcus Reid",
    specialty: "General Practice",
    avatarColor: "bg-emerald-500",
    bio: "Family medicine physician focused on holistic primary care.",
    hours: {
      start: "08:00",
      end: "16:00",
      lunchStart: "12:30",
      lunchEnd: "13:30",
      workingDays: [1, 2, 3, 4, 5, 6],
      outOfOffice: [],
    },
  },
  {
    id: "doc-3",
    name: "Dr. Priya Kapoor",
    specialty: "Pediatrics",
    avatarColor: "bg-sky-500",
    bio: "Pediatrician specializing in developmental and adolescent medicine.",
    hours: {
      start: "10:00",
      end: "18:00",
      lunchStart: "13:00",
      lunchEnd: "14:00",
      workingDays: [1, 2, 3, 4, 5],
      outOfOffice: [],
    },
  },
  {
    id: "doc-4",
    name: "Dr. Julian Alvarez",
    specialty: "Dermatology",
    avatarColor: "bg-amber-500",
    bio: "Dermatologist offering telehealth screenings and follow-up care.",
    hours: {
      start: "09:00",
      end: "15:00",
      workingDays: [2, 3, 4, 5],
      outOfOffice: [],
    },
  },
  {
    id: "doc-5",
    name: "Dr. Hana Okafor",
    specialty: "Neurology",
    avatarColor: "bg-violet-500",
    bio: "Neurologist specializing in migraine and sleep disorders.",
    hours: {
      start: "09:00",
      end: "17:00",
      lunchStart: "12:00",
      lunchEnd: "13:00",
      workingDays: [1, 2, 3, 4, 5],
      outOfOffice: [],
    },
  },
];

/** Seed a couple of demo appointments so the doctor dashboard isn't empty. */
export function seedAppointments(): Appointment[] {
  const today = new Date();
  const iso = (d: Date, hh: number, mm: number) => {
    const nd = new Date(d);
    nd.setHours(hh, mm, 0, 0);
    return nd.toISOString();
  };
  return [
    {
      id: "apt-seed-1",
      doctorId: "doc-1",
      patientName: "Sam Rivera",
      patientEmail: "sam@example.com",
      startISO: iso(today, 10, 30),
      status: "Upcoming",
      intake: {
        reason: "Follow-up on blood pressure medication",
        symptoms: "Occasional dizziness in the morning.",
        history: ["Hypertension"],
        medications: "Lisinopril 10mg",
        allergies: "None",
      },
      createdAt: new Date().toISOString(),
    },
    {
      id: "apt-seed-2",
      doctorId: "doc-1",
      patientName: "Jamie Osei",
      patientEmail: "jamie@example.com",
      startISO: iso(addDays(today, 1), 14, 0),
      status: "Upcoming",
      intake: {
        reason: "Chest tightness during exercise",
        symptoms: "Shortness of breath after 10 minutes of jogging.",
        history: ["Asthma"],
        medications: "Albuterol inhaler",
        allergies: "Penicillin",
      },
      createdAt: new Date().toISOString(),
    },
    {
      id: "apt-seed-3",
      doctorId: "doc-2",
      patientName: "Alex Kim",
      patientEmail: "alex@example.com",
      startISO: iso(today, 9, 0),
      status: "Completed",
      intake: {
        reason: "Annual physical",
        symptoms: "None",
        history: [],
      },
      createdAt: new Date().toISOString(),
    },
  ];
}

/** Helper for a stable "today" label. */
export const todayISODate = () => format(new Date(), "yyyy-MM-dd");
