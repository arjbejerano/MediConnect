import { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Video, VideoOff, PhoneOff } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  doctorName: string;
  patientName: string;
}

/**
 * Simulated WebRTC room: opens the local camera as a preview and shows a
 * placeholder tile for the remote participant.
 */
export function VideoRoomDialog({
  open,
  onOpenChange,
  doctorName,
  patientName,
}: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setError(null);

    navigator.mediaDevices
      ?.getUserMedia({ video: true, audio: true })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch((e) => {
        setError(
          e?.message ??
            "Camera unavailable. Grant permission or check your device.",
        );
      });

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [open]);

  const toggleMic = () => {
    const s = streamRef.current;
    if (!s) return;
    s.getAudioTracks().forEach((t) => (t.enabled = !t.enabled));
    setMicOn((v) => !v);
  };
  const toggleCam = () => {
    const s = streamRef.current;
    if (!s) return;
    s.getVideoTracks().forEach((t) => (t.enabled = !t.enabled));
    setCamOn((v) => !v);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Video Consultation
            <Badge variant="secondary" className="animate-pulse">
              ● Live (simulated)
            </Badge>
          </DialogTitle>
          <DialogDescription>
            {patientName} &rarr; {doctorName}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          {/* Remote (simulated) */}
          <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-slate-800 to-slate-950 text-white">
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-2xl font-semibold">
                {doctorName
                  .split(" ")
                  .slice(-1)[0]
                  .charAt(0)}
              </div>
              <div className="text-sm">{doctorName}</div>
              <div className="text-xs text-white/60">Connecting…</div>
            </div>
            <span className="absolute bottom-2 left-2 rounded bg-black/40 px-2 py-0.5 text-xs">
              {doctorName}
            </span>
          </div>

          {/* Local preview */}
          <div className="relative aspect-video overflow-hidden rounded-lg bg-black">
            {error ? (
              <div className="flex h-full items-center justify-center p-4 text-center text-sm text-white/80">
                {error}
              </div>
            ) : (
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="h-full w-full object-cover"
              />
            )}
            <span className="absolute bottom-2 left-2 rounded bg-black/40 px-2 py-0.5 text-xs text-white">
              You ({patientName})
            </span>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-center gap-3">
          <Button
            variant={micOn ? "secondary" : "destructive"}
            size="icon"
            onClick={toggleMic}
            aria-label="Toggle microphone"
          >
            {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
          </Button>
          <Button
            variant={camOn ? "secondary" : "destructive"}
            size="icon"
            onClick={toggleCam}
            aria-label="Toggle camera"
          >
            {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
          </Button>
          <Button
            variant="destructive"
            onClick={() => onOpenChange(false)}
            className="gap-2"
          >
            <PhoneOff className="h-4 w-4" /> Leave
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
