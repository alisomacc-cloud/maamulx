import { useEffect, useState } from "react";
import { GraduationCap } from "lucide-react";
import { supabase } from "../lib/supabase"; // Hubi path-ka client-kaaga

interface TrustedSchool {
  id: string;
  school_name: string;
  logo_url: string | null;
}

export default function TrustBar() {
  const [schools, setSchools] = useState<TrustedSchool[]>([]);
  const [loading, setLoading] = useState(true);
  const [failedLogos, setFailedLogos] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let isMounted = true;

    async function fetchTrustedSchools() {
      try {
        const { data, error } = await supabase.rpc("get_trusted_schools");

        if (error) throw error;
        if (isMounted) {
          setSchools((data as TrustedSchool[]) ?? []);
        }
      } catch {
        if (isMounted) {
          setSchools([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchTrustedSchools();

    return () => {
      isMounted = false;
    };
  }, []);

  if (!loading && schools.length === 0) {
    return null;
  }

  const sliderItems = [...schools, ...schools];

  return (
    <section
      aria-label="Trusted schools"
      style={{
        fontFamily: "'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
      }}
      className="relative overflow-hidden py-10"
    >
      <style>{`
        @keyframes maamulx-logo-slide {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .maamulx-logo-track {
          display: flex;
          width: max-content;
          animation: maamulx-logo-slide 28s linear infinite;
        }
        .maamulx-logo-wrapper:hover .maamulx-logo-track {
          animation-play-state: paused;
        }
      `}</style>

      {/* max-w-6xl + 5 cards (~200px width + gap) waxay muujinaysaa 4-5 kaar markiiba */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Header with side lines */}
        <div className="mb-7 flex items-center justify-center gap-4">
          <span className="h-[1px] w-10 bg-amber-500/50 sm:w-14" />
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-600 sm:text-xs">
            Our Trusted Schools
          </p>
          <span className="h-[1px] w-10 bg-amber-500/50 sm:w-14" />
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="flex items-center justify-center gap-5 overflow-hidden py-1">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="flex w-44 shrink-0 flex-col items-center gap-2.5 sm:w-48"
              >
                <div className="h-24 w-full animate-pulse rounded-2xl border border-slate-200/80 bg-white shadow-2xs" />
                <div className="h-3 w-24 animate-pulse rounded bg-slate-200/80" />
              </div>
            ))}
          </div>
        ) : (
          /* Sliding Logo Cards + Name Below Each Card */
          <div className="maamulx-logo-wrapper relative overflow-hidden">
            {/* Soft left & right edge fade */}
            <div className="pointer-events-none absolute bottom-0 left-0 top-0 z-10 w-8 bg-gradient-to-r from-white via-white/70 to-transparent sm:w-14" />
            <div className="pointer-events-none absolute bottom-0 right-0 top-0 z-10 w-8 bg-gradient-to-l from-white via-white/70 to-transparent sm:w-14" />

            <div className="maamulx-logo-track gap-5 py-1">
              {sliderItems.map((school, index) => {
                const uniqueKey = `${school.id}-${index}`;
                const hasValidLogo =
                  Boolean(school.logo_url) && !failedLogos[school.id];

                return (
                  <div
                    key={uniqueKey}
                    className="group flex w-44 shrink-0 flex-col items-center sm:w-48"
                  >
                    {/* Logo Card */}
                    <div
                      title={school.school_name}
                      className="flex h-24 w-full items-center justify-center rounded-2xl border border-slate-200/85 bg-white px-5 py-3.5 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-slate-300 group-hover:shadow-sm"
                    >
                      {hasValidLogo && school.logo_url ? (
                        <img
                          src={school.logo_url}
                          alt={school.school_name}
                          loading="lazy"
                          onError={() =>
                            setFailedLogos((prev) => ({
                              ...prev,
                              [school.id]: true,
                            }))
                          }
                          className="max-h-14 w-auto max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-maamulx-blue">
                          <GraduationCap size={22} />
                        </div>
                      )}
                    </div>

                    {/* School Name Below Card */}
                    <p className="mt-2.5 line-clamp-1 w-full text-center text-xs font-bold tracking-[-0.01em] text-slate-700 transition-colors group-hover:text-slate-950">
                      {school.school_name}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}