import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  addDays,
  format,
  isSameDay,
  startOfDay,
  startOfWeek,
} from "date-fns";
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
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Video,
  Clock,
  Ban,
  User2,
} from "lucide-react";
import { toast } from "sonner";

import { useTelehealth } from "@/lib/telehealth/store";
import type { Appointment, AppointmentStatus } from "@/lib/telehealth/types";
import { VideoRoomDialog } from "@/components/telehealth/VideoRoomDialog";

export const Route = createFileRoute("/doctor/schedule")({
  component: DoctorDashboard,
  head: () => ({
    meta: [
      { title: "Doctor Dashboard — MediConnect" },
      {
        name: "description",
        content:
          "Manage your calendar, working hours, and patient intake notes.",
      },
    ],
  }),
});

function DoctorDashboard() {
  const {
    doctors,
    activeDoctorId,
    setActiveDoctorId,
    appointments,
    updateAppointmentStatus,
    updateDoctorHours,
  } = useTelehealth();

  const doctor = useMemo(
    () => doctors.find((d) => d.id === activeDoctorId) ?? doctors[0],
    [doctors, activeDoctorId],
  );

  const [view, setView] = useState<"day" | "week">("day");
  const [anchor, setAnchor] = useState<Date>(startOfDay(new Date()));
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [videoOpen, setVideoOpen] = useState(false);

  const days = useMemo(() => {
    if (view === "day") return [anchor];
    const start = startOfWeek(anchor, { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [view, anchor]);

  const doctorAppointments = useMemo(
    () => appointments.filter((a) => a.doctorId === doctor.id),
    [appointments, doctor.id],
  );

  const shift = (delta: number) =>
    setAnchor((d) => addDays(d, view === "day" ? delta : delta * 7));

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Doctor Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage today's agenda, working hours, and patient records.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Label className="text-xs text-muted-foreground">Viewing as</Label>
          <Select value={doctor.id} onValueChange={setActiveDoctorId}>
            <SelectTrigger className="w-[240px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {doctors.map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  {d.name} · {d.specialty}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs defaultValue="agenda">
        <TabsList>
          <TabsTrigger value="agenda">
            <CalendarIcon className="mr-1 h-4 w-4" /> Agenda
          </TabsTrigger>
          <TabsTrigger value="hours">
            <Clock className="mr-1 h-4 w-4" /> Working Hours
          </TabsTrigger>
        </TabsList>

        <TabsContent value="agenda" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
              <div>
                <CardTitle>
                  {view === "day"
                    ? format(anchor, "EEEE, MMMM d")
                    : `Week of ${format(days[0], "MMM d")}`}
                </CardTitle>
                <CardDescription>
                  {doctorAppointments.length} total appointments
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={() => shift(-1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setAnchor(startOfDay(new Date()))}
                >
                  Today
                </Button>
                <Button variant="outline" size="icon" onClick={() => shift(1)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Separator orientation="vertical" className="mx-1 h-6" />
                <Select
                  value={view}
                  onValueChange={(v) => setView(v as "day" | "week")}
                >
                  <SelectTrigger className="w-[110px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="day">Day</SelectItem>
                    <SelectItem value="week">Week</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <AgendaGrid
                days={days}
                appointments={doctorAppointments}
                onSelect={setSelectedApt}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hours" className="mt-4">
          <WorkingHoursCard
            key={doctor.id}
            doctor={doctor}
            onSave={(hours) => {
              updateDoctorHours(doctor.id, hours);
              toast.success("Working hours updated");
            }}
          />
        </TabsContent>
      </Tabs>

      <PatientDrawer
        appointment={selectedApt}
        doctorName={doctor.name}
        onOpenChange={(open) => !open && setSelectedApt(null)}
        onStatusChange={(status) => {
          if (selectedApt) {
            updateAppointmentStatus(selectedApt.id, status);
            setSelectedApt({ ...selectedApt, status });
            toast.success(`Marked ${status.toLowerCase()}`);
          }
        }}
        onJoinVideo={() => setVideoOpen(true)}
      />

      {selectedApt && (
        <VideoRoomDialog
          open={videoOpen}
          onOpenChange={setVideoOpen}
          doctorName={doctor.name}
          patientName={selectedApt.patientName}
        />
      )}
    </main>
  );
}

/* ---------------- Agenda ---------------- */

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  Upcoming: "bg-sky-100 text-sky-700 border-sky-200",
  "In Progress": "bg-amber-100 text-amber-700 border-amber-200",
  Completed: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Cancelled: "bg-rose-100 text-rose-700 border-rose-200",
};

function AgendaGrid({
  days,
  appointments,
  onSelect,
}: {
  days: Date[];
  appointments: Appointment[];
  onSelect: (a: Appointment) => void;
}) {
  return (
    <div
      className={cn(
        "grid gap-3",
        days.length === 1 ? "grid-cols-1" : "grid-cols-1 md:grid-cols-7",
      )}
    >
      {days.map((day) => {
        const dayAppts = appointments
          .filter((a) => isSameDay(new Date(a.startISO), day))
          .sort(
            (a, b) =>
              new Date(a.startISO).getTime() - new Date(b.startISO).getTime(),
          );

        return (
          <div key={day.toISOString()} className="rounded-lg border">
            <div className="border-b px-3 py-2 text-xs font-medium text-muted-foreground">
              {format(day, days.length === 1 ? "EEEE, MMMM d" : "EEE d")}
            </div>
            <div className="space-y-2 p-2 min-h-[120px]">
              {dayAppts.length === 0 ? (
                <div className="rounded-md py-6 text-center text-xs text-muted-foreground">
                  No appointments
                </div>
              ) : (
                dayAppts.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => onSelect(a)}
                    className="w-full rounded-md border bg-card p-2 text-left transition-colors hover:bg-muted/60"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-semibold">
                        {format(new Date(a.startISO), "h:mm a")}
                      </div>
                      <Badge
                        variant="outline"
                        className={cn("text-xs", STATUS_STYLES[a.status])}
                      >
                        {a.status}
                      </Badge>
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                      <User2 className="h-3 w-3" /> {a.patientName}
                    </div>
                    <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                      {a.intake.reason}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- Working Hours ---------------- */

function WorkingHoursCard({
  doctor,
  onSave,
}: {
  doctor: ReturnType<typeof useTelehealth>["doctors"][number];
  onSave: (hours: typeof doctor.hours) => void;
}) {
  const [start, setStart] = useState(doctor.hours.start);
  const [end, setEnd] = useState(doctor.hours.end);
  const [lunchStart, setLunchStart] = useState(doctor.hours.lunchStart ?? "");
  const [lunchEnd, setLunchEnd] = useState(doctor.hours.lunchEnd ?? "");
  const [workingDays, setWorkingDays] = useState<number[]>(
    doctor.hours.workingDays,
  );
  const [oooInput, setOooInput] = useState("");
  const [ooo, setOoo] = useState<string[]>(doctor.hours.outOfOffice);

  const toggleDay = (d: number) =>
    setWorkingDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort(),
    );

  const addOoo = () => {
    if (oooInput && !ooo.includes(oooInput)) {
      setOoo([...ooo, oooInput]);
      setOooInput("");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Working Hours & Overrides</CardTitle>
        <CardDescription>
          Adjust your shift, lunch break, working days, and out-of-office dates
          for {doctor.name}.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-4">
          <TimeInput label="Shift start" value={start} onChange={setStart} />
          <TimeInput label="Shift end" value={end} onChange={setEnd} />
          <TimeInput
            label="Lunch start"
            value={lunchStart}
            onChange={setLunchStart}
          />
          <TimeInput
            label="Lunch end"
            value={lunchEnd}
            onChange={setLunchEnd}
          />
        </div>

        <div>
          <Label className="mb-2 block">Working days</Label>
          <div className="flex flex-wrap gap-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
              (name, idx) => {
                const active = workingDays.includes(idx);
                return (
                  <button
                    key={name}
                    onClick={() => toggleDay(idx)}
                    className={cn(
                      "rounded-md border px-3 py-1.5 text-sm transition-colors",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "hover:bg-muted",
                    )}
                  >
                    {name}
                  </button>
                );
              },
            )}
          </div>
        </div>

        <div>
          <Label className="mb-2 block">Out of Office</Label>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              type="date"
              value={oooInput}
              onChange={(e) => setOooInput(e.target.value)}
              className="w-[180px]"
            />
            <Button variant="secondary" onClick={addOoo}>
              Add day
            </Button>
            {ooo.map((d) => (
              <Badge
                key={d}
                variant="outline"
                className="gap-1 border-rose-200 bg-rose-50 text-rose-700"
              >
                <Ban className="h-3 w-3" /> {d}
                <button
                  onClick={() => setOoo(ooo.filter((x) => x !== d))}
                  className="ml-1 rounded-full text-rose-700/70 hover:text-rose-700"
                  aria-label="Remove"
                >
                  ×
                </button>
              </Badge>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-md border p-3">
          <div>
            <div className="text-sm font-medium">Accepting new bookings</div>
            <div className="text-xs text-muted-foreground">
              Applies to future patient booking flows.
            </div>
          </div>
          <Switch defaultChecked />
        </div>

        <div className="flex justify-end">
          <Button
            onClick={() =>
              onSave({
                start,
                end,
                lunchStart: lunchStart || undefined,
                lunchEnd: lunchEnd || undefined,
                workingDays,
                outOfOffice: ooo,
              })
            }
          >
            Save changes
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function TimeInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <Label className="mb-1.5 block">{label}</Label>
      <Input type="time" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

/* ---------------- Patient Drawer ---------------- */

function PatientDrawer({
  appointment,
  doctorName,
  onOpenChange,
  onStatusChange,
  onJoinVideo,
}: {
  appointment: Appointment | null;
  doctorName: string;
  onOpenChange: (open: boolean) => void;
  onStatusChange: (s: AppointmentStatus) => void;
  onJoinVideo: () => void;
}) {
  const open = !!appointment;
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        {appointment && (
          <>
            <SheetHeader>
              <SheetTitle>{appointment.patientName}</SheetTitle>
              <SheetDescription>
                Appointment with {doctorName} on{" "}
                {format(
                  new Date(appointment.startISO),
                  "EEE, MMM d 'at' h:mm a",
                )}
              </SheetDescription>
            </SheetHeader>

            <div className="mt-4 space-y-5 px-4 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className={cn(STATUS_STYLES[appointment.status])}
                >
                  {appointment.status}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {appointment.patientEmail}
                </span>
              </div>

              <div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground">
                  Reason for visit
                </div>
                <div className="text-sm">{appointment.intake.reason}</div>
              </div>

              <div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground">
                  Symptoms
                </div>
                <div className="whitespace-pre-wrap text-sm">
                  {appointment.intake.symptoms || "—"}
                </div>
              </div>

              <div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground">
                  Medical history
                </div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {appointment.intake.history.length ? (
                    appointment.intake.history.map((h) => (
                      <Badge key={h} variant="secondary">
                        {h}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">None reported</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs uppercase tracking-wide text-muted-foreground">
                    Medications
                  </div>
                  <div className="text-sm">
                    {appointment.intake.medications || "—"}
                  </div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wide text-muted-foreground">
                    Allergies
                  </div>
                  <div className="text-sm">
                    {appointment.intake.allergies || "—"}
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                  Update status
                </Label>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      "Upcoming",
                      "In Progress",
                      "Completed",
                      "Cancelled",
                    ] as AppointmentStatus[]
                  ).map((s) => (
                    <Button
                      key={s}
                      size="sm"
                      variant={
                        appointment.status === s ? "default" : "outline"
                      }
                      onClick={() => onStatusChange(s)}
                    >
                      {s}
                    </Button>
                  ))}
                </div>
              </div>

              <Button
                className="w-full gap-2"
                size="lg"
                onClick={onJoinVideo}
              >
                <Video className="h-4 w-4" /> Start Video Consultation
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
