import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { Stethoscope, User2, CalendarDays } from "lucide-react";
import { useTelehealth } from "@/lib/telehealth/store";
import { cn } from "@/lib/utils";

export function AppHeader() {
  const { role, setRole } = useTelehealth();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });

  const switchRole = (r: "patient" | "doctor") => {
    setRole(r);
    navigate({ to: r === "patient" ? "/patient/book" : "/doctor/schedule" });
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Stethoscope className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold">MediConnect</div>
            <div className="text-xs text-muted-foreground">
              Telehealth Portal
            </div>
          </div>
        </Link>

        <div className="hidden items-center gap-1 rounded-full border bg-muted/40 p-1 md:flex">
          <RoleButton
            active={role === "patient"}
            onClick={() => switchRole("patient")}
            icon={<User2 className="h-4 w-4" />}
            label="Patient View"
          />
          <RoleButton
            active={role === "doctor"}
            onClick={() => switchRole("doctor")}
            icon={<CalendarDays className="h-4 w-4" />}
            label="Doctor / Admin"
          />
        </div>

        <div className="text-xs text-muted-foreground hidden sm:block">
          {path}
        </div>
      </div>
    </header>
  );
}

function RoleButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
        active
          ? "bg-background text-foreground shadow-sm"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {icon}
      {label}
    </button>
  );
}
