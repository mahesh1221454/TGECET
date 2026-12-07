import { Link } from "wouter";
import { tickerItems } from "@/data/tickerItems";

export default function Ticker() {
  return (
    <div className="w-full bg-secondary border-y border-secondary-foreground/10 relative z-30 overflow-hidden">

      {/* =========================================================
          FIXED LEFT LABEL
          ========================================================= */}
      <div className="absolute left-0 top-0 bottom-0 z-20 flex items-center bg-[#06254D] px-4 text-white text-xs font-bold shadow-[4px_0_10px_rgba(0,0,0,0.1)]">
        LATEST
      </div>


      {/* =========================================================
          MARQUEE CONTAINER
          ========================================================= */}
      <div className="ml-24 overflow-hidden group py-2">

        <div className="inline-flex w-max animate-marquee group-hover:[animation-play-state:paused]">

          {/* =====================================================
              DUPLICATE TICKER ITEMS TWICE
              This creates a continuous scrolling effect.
              ===================================================== */}
          {[...tickerItems, ...tickerItems].map((item, i) => {

            const content = (
              <div className="flex items-center shrink-0 mr-16 whitespace-nowrap">

                {/* =================================================
                    DOT
                    ================================================= */}
                <span className="w-1.5 h-1.5 rounded-full bg-[#06254D] mr-3 shrink-0" />


                {/* =================================================
                    BADGE
                    ================================================= */}
                {item.badge && (
                  <span
                    className={`mr-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase text-white animate-pulse ${
                      item.badge === "LATEST NEWS"
                        ? "bg-green-600"
                        : item.badge === "REVISED"
                        ? "bg-red-600"
                        : item.badge === "NEW"
                        ? "bg-blue-600"
                        : "bg-gray-600"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}


                {/* =================================================
                    TEXT
                    ================================================= */}
                <span
                  className={`text-sm font-medium text-secondary-foreground ${
                    item.href
                      ? "cursor-pointer hover:underline hover:text-blue-700 font-semibold"
                      : ""
                  }`}
                >
                  {item.text}
                </span>

              </div>
            );


            {/* =====================================================
                EXTERNAL / INTERNAL LINK HANDLING
                ===================================================== */}

            if (item.href) {

              const isExternal =
                item.href.startsWith("http://") ||
                item.href.startsWith("https://");


              {/* External URL */}
              if (isExternal) {
                return (
                  <a
                    key={i}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex"
                  >
                    {content}
                  </a>
                );
              }


              {/* Internal URL */}
              return (
                <Link
                  key={i}
                  href={item.href}
                  className="inline-flex"
                >
                  {content}
                </Link>
              );
            }


            {/* =====================================================
                NON-LINK ITEM
                ===================================================== */}

            return (
              <div
                key={i}
                className="inline-flex"
              >
                {content}
              </div>
            );

          })}

        </div>

      </div>


      {/* =========================================================
          SCROLL ANIMATION
          ========================================================= */}
      <style
        dangerouslySetInnerHTML={{
          __html: `

            @keyframes marquee {

              from {
                transform: translateX(0);
              }

              to {
                transform: translateX(-50%);
              }

            }


            .animate-marquee {

              display: inline-flex;
              width: max-content;

              animation: marquee 28s linear infinite;

              will-change: transform;

            }

          `,
        }}
      />

    </div>
  );
}