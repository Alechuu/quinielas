import Image from "next/image";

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
    <header className="relative z-10 flex items-center gap-2.5 sm:gap-3">
      <div className="relative h-10 w-10 shrink-0 sm:h-12 sm:w-12">
        <Image
          src="/agencia-cuca.png"
          alt="Agencia Cuca"
          width={128}
          height={128}
          priority
          className="h-full w-full"
        />
        {festive && (
          <span className="pointer-events-none absolute -top-[34%] -right-[18%] w-[72%] drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]">
            <SantaHat />
          </span>
        )}
      </div>

      <div className="min-w-0 leading-tight">
        <p className="truncate text-sm font-black tracking-wide text-[#f3e2a8] sm:text-base md:text-lg">
          Agencia Cuca
        </p>
        <p className="truncate text-[11px] font-semibold text-emerald-100/80 sm:text-xs">
          Quiniela del día · Desde 2004
        </p>
      </div>

      {festive && (
        <p className="ml-auto shrink-0 rounded-full border border-[#f3e2a8]/35 bg-[#f3e2a8]/10 px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#f3e2a8] sm:px-3 sm:text-sm">
          Felices Fiestas
        </p>
      )}
    </header>
  );
}
