import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  CalendarDays,
  Video,
  Clock,
  ShieldCheck,
  Stethoscope,
  User2,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: Landing,
  head: () => ({
    meta: [
      { title: "MediConnect — Virtual Care, Booked in Minutes" },
      {
        name: "description",
        content:
          "Schedule doctor visits, manage clinic schedules, and join secure video consultations from one telehealth portal.",
      },
    ],
  }),
});

function Landing() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-12 md:py-20">
      <section className="grid gap-10 md:grid-cols-2 md:items-center">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" /> HIPAA-conscious telehealth
            prototype
          </div>
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            Virtual care, booked in minutes.
          </h1>
          <p className="mt-4 text-muted-foreground md:text-lg">
            MediConnect is a dual-role telehealth portal. Patients book
            appointments and join secure video consultations. Doctors manage
            their schedule, working hours, and patient intake notes — all in one
            place.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/patient/book">
                <User2 className="mr-2 h-4 w-4" /> Book an Appointment
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/doctor/schedule">
                <Stethoscope className="mr-2 h-4 w-4" /> Doctor Dashboard
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FeatureCard
            icon={<CalendarDays className="h-5 w-5" />}
            title="Smart Scheduling"
            body="30-minute slots, lunch breaks, and past times filtered automatically."
          />
          <FeatureCard
            icon={<Video className="h-5 w-5" />}
            title="Video Room"
            body="One-click join into a simulated WebRTC consultation."
          />
          <FeatureCard
            icon={<Clock className="h-5 w-5" />}
            title="Working Hours"
            body="Adjust shift times or flag Out-of-Office days per doctor."
          />
          <FeatureCard
            icon={<ShieldCheck className="h-5 w-5" />}
            title="Intake Records"
            body="Doctors review patient symptoms and history in a slide-over drawer."
          />
        </div>
      </section>
    </main>
  );
}

function FeatureCard({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <Card className="border-muted/60">
      <CardContent className="p-5">
        <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
          {icon}
        </div>
        <div className="text-sm font-semibold">{title}</div>
        <div className="mt-1 text-xs text-muted-foreground">{body}</div>
      </CardContent>
    </Card>
  );
}
