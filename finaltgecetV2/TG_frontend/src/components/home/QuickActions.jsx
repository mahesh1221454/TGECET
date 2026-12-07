import { Link } from "wouter";

import {
  CreditCard,
  FileEdit,
  Printer,
  Download,
} from "lucide-react";

const actions = [
  // {
  //   title: "Pay Fee",
  //   desc: "Pay application fee online",
  //   icon: CreditCard,
  //   href: "/fee-payment",
  // },

  // {
  //   title: "Fill Application",
  //   desc: "Submit your details",
  //   icon: FileEdit,
  //   href: "/application",
  // },

  {
    title: "Print Application",
    desc: "Download submitted form",
    icon: Printer,
    href: "/print-application",
  },

  {
    title: "Download Hall Ticket",
    desc: "Get your exam admit card",
    icon: Download,
    href: "/hall-ticket",
  },

  {
    title: "Download Rank Card",
    desc: "Download your rank card",
    icon: Download,
    href: "https://uceou.in/Be_ceep/Rankcard.aspx",
    external: true,
  },
];

export default function QuickActions() {
  return (
    <section className="py-7 bg-muted/30">
      <div className="container mx-auto max-w-7xl px-4">

        {/* Centered Quick Action Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">

          {actions.map((action, i) => {
            const Icon = action.icon;

            const cardContent = (
              <div className="h-full min-h-[220px] cursor-pointer hover:border-primary/50 hover:shadow-md transition-all group bg-card border border-border rounded-xl p-5 flex flex-col items-center text-center justify-center gap-4">

                {/* Icon */}
                <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-primary-foreground group-hover:scale-110 transition-transform shadow-sm">
                  <Icon className="w-7 h-7" />
                </div>

                {/* Content */}
                <div>
                  <h3 className="font-bold text-lg mb-2 leading-tight text-primary">
                    {action.title}
                  </h3>

                  <p className="text-sm text-muted-foreground">
                    {action.desc}
                  </p>
                </div>

                {/* Hover Text */}
                <div className="text-xs font-bold text-secondary mt-1 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                  Proceed
                  <span className="text-[10px]">
                    &rarr;
                  </span>
                </div>

              </div>
            );

            {/* External Rank Card Link */}
            if (action.external) {
              return (
                <a
                  key={i}
                  href={action.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block h-full"
                >
                  {cardContent}
                </a>
              );
            }

            {/* Internal Application Links */}
            return (
              <Link
                key={i}
                href={action.href}
                className="block h-full"
              >
                {cardContent}
              </Link>
            );
          })}

        </div>

      </div>
    </section>
  );
}