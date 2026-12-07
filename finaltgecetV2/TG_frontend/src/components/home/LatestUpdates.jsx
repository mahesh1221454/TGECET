import { useState } from "react";
import { Link } from "wouter";

import {
  FileText,
  MapPin,
  CalendarDays,
  BookOpen,
  ListChecks,
  Layers,
  UserCheck,
  Receipt,
  Hash,
  ChevronRight,
  X,
  Ticket,
} from "lucide-react";

/* =========================================================
   INFORMATION SECTION
   ========================================================= */

const INFORMATION = [
  {
    label: "Notification",
    href: "/pdfs/Notification 2026-1.pdf",
    icon: FileText,
    isPdf: true,
  },

  {
    label: "List of Colleges",
    href: "/college-list",
    icon: MapPin,
  },

  {
    label: "Revised Important Dates",
    href: "/pdfs/BE (Working Professionals) - Re-Revised Dates-2026.pdf",
    icon: CalendarDays,
    isPdf: true,
    isNew: true,
  },

  {
    label: "Revised Instruction Booklet",
    href: "/pdfs/Revised Instrctions and Guidelines.pdf",
    icon: BookOpen,
    isPdf: true,
    isNew: true,
  },

  {
    label: "Syllabus",
    href: "/syllabus",
    icon: ListChecks,
  },

  {
    label: "Pattern of Exam",
    href: "/pdfs/Pattern of Examination-2026.pdf",
    icon: Layers,
    isPdf: true,
  },

  {
    label: "Sample Question paper & OMR",
    pdfs: [
      {
        name: "Sample Question Paper",
        href: "/pdfs/Sample QP.pdf",
      },
      {
        name: "Sample OMR Sheet",
        href: "/pdfs/Sample_OMRpdf.pdf",
      },
    ],
    icon: Layers,
    isPdf: true,
  },
];

/* =========================================================
   APPLICATION SECTION
   ========================================================= */

const APPLICATION = [
  {
    label: "User Guide Video for filling Online Application",
    href: "/videos/Application_guidelines.mp4",
    icon: UserCheck,
    isVideo: true,
  },

  {
    label: "Download Hall Ticket",
    href: "/hall-ticket",
    icon: Ticket,
  },
  {
    label: "Download Rank Card",
    href: "https://uceou.in/Be_ceep/Rankcard.aspx",
    icon: FileText,
    isExternal: true,
  },

  {
    label: "Know Your Payment Status",
    href: "/payment-status",
    icon: Receipt,
  },

  {
    label: "Know Your Registration Number",
    href: "/registration-number",
    icon: Hash,
  },
];

/* =========================================================
   LATEST NEWS
   ========================================================= */

const NEWS = [
  {
    text: "Results announcement: 28-09-2026",
    date: "",
    color: "text-[#06254D]",
  },
];

/* =========================================================
   COLUMN HEADER
   ========================================================= */

function ColumnHeader({ title }) {
  return (
    <div className="bg-[#06254D] text-white px-4 py-3 flex items-center gap-2 rounded-t-md">
      <span className="w-1 h-5 bg-secondary rounded-sm" />

      <h3 className="font-serif font-bold text-base tracking-wide uppercase">
        {title}
      </h3>
    </div>
  );
}

/* =========================================================
   LIST ITEM
   ========================================================= */

function ListItem({
  item,
  index,
  onOpenPdf,
  onOpenVideo,
}) {
  const Icon = item.icon;

  const content = (
    <div className="flex items-start gap-3 px-4 py-3 hover:bg-secondary/10 transition-colors group cursor-pointer">

      <Icon className="w-4 h-4 text-primary shrink-0 mt-0.5 group-hover:text-[#06254D]" />

      <div className="flex items-center gap-2 flex-1 flex-wrap">

        <span className="text-sm text-[#06254D] font-medium leading-snug">
          {item.label}
        </span>

        {item.isNew && (
          <span className="inline-flex items-center bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse shadow-md">
            LATEST NEWS
          </span>
        )}

      </div>

      <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-0.5" />

    </div>
  );

  return (
    <li
      className={
        index % 2 === 0
          ? "bg-white"
          : "bg-muted/40"
      }
    >

      {item.isPdf ? (

        <button
          type="button"
          onClick={() =>
            onOpenPdf(item.pdfs || [item])
          }
          className="w-full text-left"
        >
          {content}
        </button>

      ) : item.isVideo ? (

        <button
          type="button"
          onClick={() =>
            onOpenVideo(item.href)
          }
          className="w-full text-left"
        >
          {content}
        </button>

      ) : item.isExternal ? (
  <a
    href={item.href}
    target="_blank"
    rel="noopener noreferrer"
  >
    {content}
  </a>
) : (
  <Link href={item.href}>
    {content}
  </Link>
)}

    </li>
  );
}

/* =========================================================
   PDF MODAL
   ========================================================= */

function PdfModal({ pdf, onClose }) {
  const [selectedPdf, setSelectedPdf] =
    useState(0);

  if (!pdf) return null;

  const currentPdf = pdf[selectedPdf];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3">

      <div className="w-[95vw] h-[92vh] bg-white rounded-lg overflow-hidden shadow-2xl flex flex-col">

        {/* Header */}
        <div className="h-16 px-4 md:px-6 border-b bg-[#06254D] flex items-center justify-between">

          <h2 className="text-base md:text-xl font-bold text-white">
            PDF Documents
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-md bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>

        </div>


        {/* PDF Tabs */}
        {pdf.length > 1 && (
          <div className="flex gap-2 p-3 border-b bg-gray-50 overflow-x-auto">

            {pdf.map((p, index) => (
              <button
                key={index}
                type="button"
                onClick={() =>
                  setSelectedPdf(index)
                }
                className={`px-4 py-2 rounded-md text-sm font-semibold whitespace-nowrap transition ${
                  selectedPdf === index
                    ? "bg-[#06254D] text-white"
                    : "bg-gray-200 text-[#06254D] hover:bg-gray-300"
                }`}
              >
                {p.name || p.label}
              </button>
            ))}

          </div>
        )}


        {/* PDF Title + Download */}
        <div className="flex items-center justify-between px-4 py-2 bg-gray-100 border-b">

          <h3 className="font-semibold text-sm text-[#06254D]">
            {currentPdf.name ||
              currentPdf.label}
          </h3>

          <a
            href={currentPdf.href}
            download
            className="px-3 py-1 bg-secondary text-[#06254D] rounded text-xs font-bold"
          >
            Download
          </a>

        </div>


        {/* PDF Viewer */}
        <div className="flex-1 bg-gray-200">

          <iframe
            src={currentPdf.href}
            title={
              currentPdf.name ||
              currentPdf.label
            }
            className="w-full h-full border-0"
          />

        </div>

      </div>

    </div>
  );
}

/* =========================================================
   MAIN COMPONENT
   ========================================================= */

export default function LatestUpdates() {

  const [openPdf, setOpenPdf] =
    useState(null);

  const [openVideo, setOpenVideo] =
    useState(null);

  return (

    <section className="py-10 bg-muted/40 relative">

      <div className="container mx-auto max-w-7xl px-4">


        {/* =====================================================
            HEADING
            ===================================================== */}

        <div className="mb-8 text-center">

          <h2 className="text-3xl md:text-4xl font-serif font-bold text-[#06254D] tracking-tight inline-block">
            Latest Updates
          </h2>

          <div className="h-1 w-20 bg-secondary mt-3 rounded-full mx-auto" />

          <p className="text-sm text-muted-foreground mt-3 max-w-2xl mx-auto">
            Stay informed with all the latest notifications,
            application steps, and announcements for TG
            ECET(WP)-2026.
          </p>

        </div>


        {/* =====================================================
            SCROLLING NOTICE
            ===================================================== */}

        <div className="bg-secondary/20 border border-secondary/40 rounded-md mb-8 overflow-hidden flex items-stretch">


          {/* Notice label */}
          <div className="bg-[#06254D] text-white text-xs font-bold px-3 flex items-center uppercase tracking-wide shrink-0">
            Notice
          </div>


          {/* =================================================
              CONTINUOUS SCROLLING AREA
              ================================================= */}

          <div className="flex-1 overflow-hidden py-2">

            <div className="inline-flex w-max animate-bottom-marquee text-sm font-medium text-[#06254D]">


              {/* =================================================
                  FIRST SET
                  ================================================= */}


              {/* Download Rank Card */}
              <div className="inline-flex items-center shrink-0 mr-16">

                <a
                  href="https://uceou.in/Be_ceep/Rankcard.aspx"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center cursor-pointer hover:text-blue-700 hover:underline transition-colors"
                >

                  <span className="inline-flex items-center bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded animate-pulse mr-2">
                    NEW
                  </span>

                  <span className="font-semibold">
                    Download Rank Card
                  </span>

                </a>

              </div>


              {/* =================================================
                  SECOND SET
                  Duplicate for seamless scrolling
                  ================================================= */}


              {/* Download Rank Card */}
              <div className="inline-flex items-center shrink-0 mr-16">

                <a
                  href="https://uceou.in/Be_ceep/Rankcard.aspx"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center cursor-pointer hover:text-blue-700 hover:underline transition-colors"
                >

                  <span className="inline-flex items-center bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded animate-pulse mr-2">
                    NEW
                  </span>

                  <span className="font-semibold">
                    Download Rank Card
                  </span>

                </a>

              </div>


              {/* Third Download Rank Card */}
              <div className="inline-flex items-center shrink-0 mr-16">

                <a
                  href="https://uceou.in/Be_ceep/Rankcard.aspx"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center cursor-pointer hover:text-blue-700 hover:underline transition-colors"
                >

                  <span className="inline-flex items-center bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded animate-pulse mr-2">
                    NEW
                  </span>

                  <span className="font-semibold">
                    Download Rank Card
                  </span>

                </a>

              </div>


            </div>

          </div>

        </div>


        {/* =====================================================
            THREE COLUMN SECTION
            ===================================================== */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">


          {/* =================================================
              INFORMATION CARD
              ================================================= */}

          <div className="bg-card border border-border rounded-md shadow-sm overflow-hidden flex flex-col">

            <ColumnHeader title="Information" />

            <ul className="divide-y divide-border">

              {INFORMATION.map(
                (item, i) => (
                  <ListItem
                    key={i}
                    item={item}
                    index={i}
                    onOpenPdf={setOpenPdf}
                    onOpenVideo={setOpenVideo}
                  />
                )
              )}

            </ul>

          </div>


          {/* =================================================
              APPLICATION CARD
              ================================================= */}

          <div className="bg-card border border-border rounded-md shadow-sm overflow-hidden flex flex-col">

            <ColumnHeader title="Application" />

            <ul className="divide-y divide-border">

              {APPLICATION.map(
                (item, i) => (
                  <ListItem
                    key={i}
                    item={item}
                    index={i}
                    onOpenPdf={setOpenPdf}
                    onOpenVideo={setOpenVideo}
                  />
                )
              )}

            </ul>

          </div>


          {/* =================================================
              LATEST NEWS CARD
              ================================================= */}

          <div className="bg-card border border-border rounded-md shadow-sm overflow-hidden flex flex-col">

            <ColumnHeader title="Latest News" />

            <div className="p-4 space-y-3 text-sm">

              {NEWS.map((n, i) => (

                <div
                  key={i}
                  className="pb-3 border-b border-dashed border-border last:border-0 last:pb-0"
                >

                  <p
                    className={`font-semibold leading-snug ${n.color}`}
                  >
                    {n.text}
                  </p>

                  {n.date && (

                    <p className="text-xs text-muted-foreground mt-1 font-medium">

                      Date:{" "}

                      <span className="text-rose-700 font-semibold">
                        {n.date}
                      </span>

                    </p>

                  )}

                </div>

              ))}

            </div>

          </div>

        </div>

      </div>


      {/* =====================================================
          PDF MODAL
          ===================================================== */}

      <PdfModal
        pdf={openPdf}
        onClose={() =>
          setOpenPdf(null)
        }
      />


      {/* =====================================================
          VIDEO MODAL
          ===================================================== */}

      {openVideo && (

        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">

          <div className="relative w-full max-w-5xl bg-black rounded-lg overflow-hidden shadow-2xl">


            {/* Close Button */}
            <button
              type="button"
              onClick={() =>
                setOpenVideo(null)
              }
              className="absolute top-3 right-3 z-10 w-10 h-10 flex items-center justify-center text-white bg-red-600 hover:bg-red-700 rounded-md text-2xl"
            >
              ×
            </button>


            {/* Video */}
            <video
              controls
              autoPlay
              className="w-full h-auto max-h-[90vh]"
            >

              <source
                src={openVideo}
                type="video/mp4"
              />

              Your browser does not support the video tag.

            </video>

          </div>

        </div>

      )}


      {/* =====================================================
          BOTTOM SCROLL ANIMATION
          ===================================================== */}

      <style
        dangerouslySetInnerHTML={{
          __html: `

            @keyframes bottom-marquee {

              from {
                transform: translateX(0);
              }

              to {
                transform: translateX(-50%);
              }

            }


            .animate-bottom-marquee {

              display: inline-flex;
              width: max-content;

              animation: bottom-marquee 25s linear infinite;

              will-change: transform;

            }

          `,
        }}
      />

    </section>

  );
}