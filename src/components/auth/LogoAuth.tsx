import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoAuth({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex justify-center", className)}>
      <Image
        src="/images/logo_cleacode_no_background.svg"
        alt="Cleacode"
        width={200}
        height={44}
        priority
        className="h-auto w-48"
      />
    </Link>
  );
}
