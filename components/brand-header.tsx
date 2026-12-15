import Image from "next/image";
import { ChristmasTrim, FestiveCluster } from "@/components/christmas-decor";

function SantaHat() {
  return (
    <svg viewBox="0 0 80 64" aria-hidden="true" className="h-auto w-full">
      <path
        d="M18 30c1-12 12-22 26-22 1.5 7-4 12-9 13 12-3 28 2 33 16 3 8 1 15-6 18-15 7-38 6-48-2-5-4-3-15 4-23z"
        fill="#c83b3b"
      />
      <path
        d="M30 16c6-4 16-4 22 2-8 1-14 4-22 8-2-4-2-7 0-10z"
        fill="#a82f34"
        opacity="0.55"
      />
      <circle cx="16" cy="28" r="8.5" fill="#f6edd6" />
      <ellipse cx="44" cy="52" rx="23" ry="8.5" fill="#f6edd6" />
    </svg>
  );
}

export function BrandHeader({ festive }: { festive: boolean }) {
  return (
    <header className="relative z-10 flex flex-col lg:h-full">
      <div className="flex flex-1 items-stretch gap-2 sm:gap-3 lg:flex-col lg:items-center lg:gap-3">
        <div className="relative h-[188px] w-[188px] shrink-0 sm:h-[208px] sm:w-[208px] lg:h-[216px] lg:w-[216px]">
          <Image
            src="/agencia-cuca.png"
            alt="Agencia Cuca"
            width={576}
            height={576}
            priority
            className="h-full w-full"
          />
          {festive && (
            <span className="pointer-events-none absolute top-[2%] right-[1%] w-[30%] translate-x-[18%] -translate-y-[36%] drop-shadow-[0_2px_2px_rgba(0,0,0,0.4)]">
              <SantaHat />
            </span>
          )}
        </div>
        {festive && <FestiveCluster />}
      </div>
      {festive && <ChristmasTrim />}
    </header>
  );
}
