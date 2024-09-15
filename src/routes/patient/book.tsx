import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Sparkles,
  Stethoscope,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

import { useTelehealth } from "@/lib/telehealth/store";
import { generateAvailableSlots } from "@/lib/telehealth/slots";
import { MEDICAL_HISTORY_OPTIONS, SPECIALTIES } from "@/lib/telehealth/data";
import type { Appointment, IntakeForm } from "@/lib/telehealth/types";
import { VideoRoomDialog } from "@/components/telehealth/VideoRoomDialog";

export const Route = createFileRoute("/patient/book")({
  component: PatientBookPage,
  head: () => ({
    meta: [
      { title: "Book an Appointment — MediConnect" },
      {
        name: "description",
        content:
          "Find a doctor, pick a time slot, and confirm your virtual visit.",
      },
    ],
  }),
});

type Step = 0 | 1 | 2 | 3;

function PatientBookPage() {
  const { doctors, appointments, addAppointment } = useTelehealth();

  const [step, setStep] = useState<Step>(0);
  const [specialty, setSpecialty] = useState<string>("all");
  const [doctorId, setDoctorId] = useState<string | null>(null);
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [slotISO, setSlotISO] = useState<string | null>(null);
  const [intake, setIntake] = useState<IntakeForm>({
    reason: "",
    symptoms: "",
    history: [],
    medications: "",
    allergies: "",
  });
  const [patientName, setPatientName] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [confirmedApt, setConfirmedApt] = useState<Appointment | null>(null);
  const [videoOpen, setVideoOpen] = useState(false);

  const filteredDoctors = useMemo(
    () =>
      specialty === "all"
        ? doctors
        : doctors.filter((d) => d.specialty === specialty),
    [doctors, specialty],
  );
  const doctor = useMemo(
    () => doctors.find((d) => d.id === doctorId) ?? null,
    [doctors, doctorId],
  );

  const slots = useMemo(() => {
    if (!doctor || !date) return [];
    return generateAvailableSlots(date, doctor, appointments);
  }, [doctor, date, appointments]);

  const canNext =
    (step === 0 && !!doctor) ||
    (step === 1 && !!slotISO) ||
    (step === 2 &&
      patientName.trim().length > 1 &&
      patientEmail.includes("@") &&
      intake.reason.trim().length > 2);

  const submit = () => {
    if (!doctor || !slotISO) return;
    const apt: Appointment = {
      id: `apt-${Date.now()}`,
      doctorId: doctor.id,
      patientName: patientName.trim(),
      patientEmail: patientEmail.trim(),
      startISO: slotISO,
      status: "Upcoming",
      intake,
      createdAt: new Date().toISOString(),
    };
    addAppointment(apt);
    setConfirmedApt(apt);
    setStep(3);
    toast.success("Appointment booked", {
      description: `${format(new Date(slotISO), "EEE, MMM d 'at' h:mm a")} with ${doctor.name}`,
    });
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          Book an Appointment
        </h1>
        <p className="text-sm text-muted-foreground">
          Four quick steps to your virtual visit.
        </p>
      </div>

      <Stepper step={step} />

      <div className="mt-6">
        {step === 0 && (
          <StepDoctor
            specialty={specialty}
            setSpecialty={setSpecialty}
            doctorId={doctorId}
            setDoctorId={setDoctorId}
            filteredDoctors={filteredDoctors}
          />
        )}
        {step === 1 && doctor && (
          <StepDateSlot
            date={date}
            setDate={(d) => {
              setDate(d);
              setSlotISO(null);
            }}
            slots={slots}
            slotISO={slotISO}
            setSlotISO={setSlotISO}
            doctorName={doctor.name}
          />
        )}
        {step === 2 && (
          <StepIntake
            intake={intake}
            setIntake={setIntake}
            patientName={patientName}
            setPatientName={setPatientName}
            patientEmail={patientEmail}
            setPatientEmail={setPatientEmail}
          />
        )}
        {step === 3 && confirmedApt && doctor && (
          <StepConfirm
            appointment={confirmedApt}
            doctorName={doctor.name}
            onJoin={() => setVideoOpen(true)}
          />
        )}
      </div>

      {step < 3 && (
        <div className="mt-8 flex items-center justify-between">
          <Button
            variant="ghost"
            disabled={step === 0}
            onClick={() => setStep((s) => (s > 0 ? ((s - 1) as Step) : s))}
          >
            <ChevronLeft className="mr-1 h-4 w-4" /> Back
          </Button>
          {step < 2 ? (
            <Button
              disabled={!canNext}
              onClick={() => setStep((s) => ((s + 1) as Step))}
            >
              Continue <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          ) : (
            <Button disabled={!canNext} onClick={submit}>
              Confirm booking <Check className="ml-1 h-4 w-4" />
            </Button>
          )}
        </div>
      )}

      {confirmedApt && doctor && (
        <VideoRoomDialog
          open={videoOpen}
          onOpenChange={setVideoOpen}
          doctorName={doctor.name}
          patientName={confirmedApt.patientName}
        />
      )}
    </main>
  );
}

/* ---------------- Stepper ---------------- */

function Stepper({ step }: { step: number }) {
  const items = [
    { icon: <Stethoscope className="h-4 w-4" />, label: "Doctor" },
    { icon: <CalendarDays className="h-4 w-4" />, label: "Date & Time" },
    { icon: <ClipboardList className="h-4 w-4" />, label: "Intake" },
    { icon: <Sparkles className="h-4 w-4" />, label: "Confirm" },
  ];
  return (
    <ol className="flex items-center gap-2">
      {items.map((it, i) => {
        const active = i === step;
        const done = i < step;
        return (
          <li key={it.label} className="flex flex-1 items-center gap-2">
            <div
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full border text-xs font-medium",
                active && "border-primary bg-primary text-primary-foreground",
                done && "border-primary/60 bg-primary/10 text-primary",
                !active && !done && "text-muted-foreground",
              )}
            >
              {done ? <Check className="h-4 w-4" /> : it.icon}
            </div>
            <div className="hidden text-xs font-medium sm:block">
              {it.label}
            </div>
            {i < items.length - 1 && (
              <div
                className={cn(
                  "h-px flex-1",
                  done ? "bg-primary/60" : "bg-border",
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* ---------------- Step 1: Doctor ---------------- */

function StepDoctor({
  specialty,
  setSpecialty,
  doctorId,
  setDoctorId,
  filteredDoctors,
}: {
  specialty: string;
  setSpecialty: (s: string) => void;
  doctorId: string | null;
  setDoctorId: (id: string) => void;
  filteredDoctors: ReturnType<typeof useTelehealth>["doctors"];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Select a specialty and doctor</CardTitle>
        <CardDescription>
          Filter by specialty, then pick a provider.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="max-w-xs">
          <Label className="mb-1.5 block">Specialty</Label>
          <Select value={specialty} onValueChange={setSpecialty}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All specialties</SelectItem>
              {SPECIALTIES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {filteredDoctors.map((d) => {
            const selected = doctorId === d.id;
            return (
              <button
                key={d.id}
                onClick={() => setDoctorId(d.id)}
                className={cn(
                  "flex items-start gap-3 rounded-lg border p-4 text-left transition-colors",
                  selected
                    ? "border-primary bg-primary/5 ring-1 ring-primary/40"
                    : "hover:bg-muted/40",
                )}
              >
                <div
                  className={cn(
                    "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white",
                    d.avatarColor,
                  )}
                >
                  {d.name
                    .split(" ")
                    .slice(-1)[0]
                    .charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-medium">{d.name}</div>
                    <Badge variant="secondary">{d.specialty}</Badge>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    {d.bio}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Hours {d.hours.start}–{d.hours.end}
                  </p>
                </div>
              </button>
            );
          })}
          {filteredDoctors.length === 0 && (
            <div className="col-span-full rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
              No doctors match that specialty.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

/* ---------------- Step 2: Date & Slots ---------------- */

function StepDateSlot({
  date,
  setDate,
  slots,
  slotISO,
  setSlotISO,
  doctorName,
}: {
  date: Date | undefined;
  setDate: (d: Date | undefined) => void;
  slots: { startISO: string; label: string }[];
  slotISO: string | null;
  setSlotISO: (s: string) => void;
  doctorName: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Pick a date and time</CardTitle>
        <CardDescription>
          Available 30-minute slots with {doctorName}. Lunch and past times are
          filtered out automatically.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 md:grid-cols-[auto_1fr]">
        <div className="rounded-lg border p-2">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            disabled={{ before: new Date(new Date().setHours(0, 0, 0, 0)) }}
            className="pointer-events-auto"
          />
        </div>

        <div>
          <div className="mb-2 text-sm font-medium">
            {date ? format(date, "EEEE, MMMM d, yyyy") : "Select a date"}
          </div>
          {slots.length === 0 ? (
            <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
              No availability on this day. Try another date.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {slots.map((s) => {
                const active = slotISO === s.startISO;
                return (
                  <button
                    key={s.startISO}
                    onClick={() => setSlotISO(s.startISO)}
                    className={cn(
                      "rounded-md border px-3 py-2 text-sm transition-colors",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "hover:bg-muted",
                    )}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

/* ---------------- Step 3: Intake ---------------- */

function StepIntake({
  intake,
  setIntake,
  patientName,
  setPatientName,
  patientEmail,
  setPatientEmail,
}: {
  intake: IntakeForm;
  setIntake: (u: IntakeForm) => void;
  patientName: string;
  setPatientName: (v: string) => void;
  patientEmail: string;
  setPatientEmail: (v: string) => void;
}) {
  const toggleHistory = (item: string) => {
    setIntake({
      ...intake,
      history: intake.history.includes(item)
        ? intake.history.filter((h) => h !== item)
        : [...intake.history, item],
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Patient intake</CardTitle>
        <CardDescription>
          Share what's going on so the doctor is prepared.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label className="mb-1.5 block">Full name</Label>
            <Input
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="Jane Doe"
            />
          </div>
          <div>
            <Label className="mb-1.5 block">Email</Label>
            <Input
              type="email"
              value={patientEmail}
              onChange={(e) => setPatientEmail(e.target.value)}
              placeholder="jane@example.com"
            />
          </div>
        </div>

        <div>
          <Label className="mb-1.5 block">Reason for visit</Label>
          <Input
            value={intake.reason}
            onChange={(e) => setIntake({ ...intake, reason: e.target.value })}
            placeholder="e.g. Persistent cough for 2 weeks"
          />
        </div>

        <div>
          <Label className="mb-1.5 block">Symptoms / chief complaints</Label>
          <Textarea
            value={intake.symptoms}
            onChange={(e) =>
              setIntake({ ...intake, symptoms: e.target.value })
            }
            rows={4}
            placeholder="Describe onset, severity, triggers…"
          />
        </div>

        <div>
          <Label className="mb-2 block">Medical history</Label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {MEDICAL_HISTORY_OPTIONS.map((item) => {
              const checked = intake.history.includes(item);
              return (
                <label
                  key={item}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm",
                    checked && "border-primary bg-primary/5",
                  )}
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={() => toggleHistory(item)}
                  />
                  {item}
                </label>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label className="mb-1.5 block">Current medications</Label>
            <Input
              value={intake.medications ?? ""}
              onChange={(e) =>
                setIntake({ ...intake, medications: e.target.value })
              }
              placeholder="e.g. Metformin 500mg"
            />
          </div>
          <div>
            <Label className="mb-1.5 block">Allergies</Label>
            <Input
              value={intake.allergies ?? ""}
              onChange={(e) =>
                setIntake({ ...intake, allergies: e.target.value })
              }
              placeholder="e.g. Penicillin"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* ---------------- Step 4: Confirm ---------------- */

function StepConfirm({
  appointment,
  doctorName,
  onJoin,
}: {
  appointment: Appointment;
  doctorName: string;
  onJoin: () => void;
}) {
  const start = new Date(appointment.startISO);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Check className="h-5 w-5 text-emerald-600" /> Appointment confirmed
        </CardTitle>
        <CardDescription>
          A confirmation was sent to {appointment.patientEmail}.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 rounded-lg border bg-muted/30 p-4 sm:grid-cols-2">
          <SummaryRow label="Doctor" value={doctorName} />
          <SummaryRow label="Patient" value={appointment.patientName} />
          <SummaryRow
            label="Date"
            value={format(start, "EEEE, MMMM d, yyyy")}
          />
          <SummaryRow label="Time" value={format(start, "h:mm a")} />
        </div>

        <Separator />

        <div className="space-y-1 text-sm">
          <div className="font-medium">Reason for visit</div>
          <div className="text-muted-foreground">
            {appointment.intake.reason}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-muted-foreground">
            The video room opens 5 minutes before your slot.
          </div>
          <Button onClick={onJoin} size="lg" className="gap-2">
            <Video className="h-4 w-4" /> Join Video Room
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div className="text-sm font-medium">{value}</div>
    </div>
  );
}
