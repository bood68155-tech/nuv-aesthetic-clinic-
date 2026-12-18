import Image from "next/image";
import { cn } from "@/lib/format";

/**
 * NUV hat-and-ring mark followed by the wordmark. Sizes with the parent's
 * font size; use `light` on dark or photographic backgrounds.
 */
export function NuvMark({
  light = false,
  className,
}: {
  light?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-[0.32em]", className)}>
      <Image
        src={light ? "/images/nuv-mark-light.png" : "/images/nuv-mark.png"}
        alt=""
        width={180}
        height={190}
        className="h-[1.3em] w-auto shrink-0"
      />
      NUV
    </span>
  );
}
