import { cn } from "@/lib/utils";

export function HagglLogo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="w-7 h-7 rounded-[7px] bg-primary flex items-center justify-center flex-shrink-0">
        <span className="text-primary-foreground font-black text-[15px] tracking-tight leading-none">H</span>
      </div>
      <span className="font-semibold text-[17px] tracking-tight text-foreground">Haggl</span>
    </div>
  );
}

export function HagglMark({ size = 28 }: { size?: number }) {
  return (
    <div
      className="bg-primary flex items-center justify-center flex-shrink-0"
      style={{ width: size, height: size, borderRadius: size * 0.25 }}
    >
      <span
        className="text-primary-foreground font-black leading-none"
        style={{ fontSize: size * 0.54 }}
      >
        H
      </span>
    </div>
  );
}
