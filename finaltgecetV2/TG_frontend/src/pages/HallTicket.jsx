import { useRef, useState } from "react";
import Papa from "papaparse";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

import {
  Printer,
  Download,
  Search,
  Loader2,
  AlertCircle,
} from "lucide-react";

import SiteLayout from "@/components/layout/SiteLayout";
import PageBanner from "@/components/layout/PageBanner";

/* =========================================================
   HALL TICKET FIXED CONFIGURATION
   ========================================================= */

const UNIVERSITY_NAME =
  "TG ECET (Working Professional) - 2026";

const ADMISSION_TITLE =
  "Telangana Engineering Common Entrance Test (WP)";

const CONDUCTED_BY =
  "Conducted by Osmania University, Hyderabad on behalf of TGCHE";

const HALL_TICKET_TITLE =
  "HALL TICKET";

/*
  Test Date is fixed.
  Test Time comes from CSV "timing" column.
*/
const TEST_DATE =
  "20th September 2026 (Sunday)";

const MODE_OF_EXAM =
  "Off-line (OMR)";

/*
  Fixed Test Centre
*/
const TEST_CENTRE =
  "Main Building, University College of Engineering (Autonomous), Osmania University, Hyderabad-500007";

/*
  Static assets
*/
const OU_LOGO =
  "/images/hallticket/ou-logo.png";

const TGCHE_LOGO =
  "/images/hallticket/TGHEC.png";

const CONVENER_SIGNATURE =
  "/images/hallticket/prof-chandra-sekhar-signature.png";

/* ========================================================= */

export default function HallTicket() {
  /* =======================================================
     FORM STATE
     ======================================================= */

  const [form, setForm] = useState({
    dob: "",
    mobile: "",
  });

  const [errors, setErrors] =
    useState({});

  /* =======================================================
     HALL TICKET STATE
     ======================================================= */

  const [showTicket, setShowTicket] =
    useState(false);

  const [hallTicketData, setHallTicketData] =
    useState(null);

  const [loading, setLoading] =
    useState(false);

  const [downloading, setDownloading] =
    useState(false);

  const [searchError, setSearchError] =
    useState("");

  /*
    CSV cache
  */
  const applicationsCache =
    useRef(null);

  /*
    Reference to actual Hall Ticket.
    Used while generating the PDF.
  */
  const hallTicketRef =
    useRef(null);

  /* =======================================================
     INPUT CHANGE
     ======================================================= */

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "mobile") {
      const numericValue =
        value.replace(/\D/g, "");

      setForm((prev) => ({
        ...prev,
        mobile: numericValue,
      }));

      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* =======================================================
     VALIDATION
     ======================================================= */

  const validate = () => {
    const newErrors = {};

    if (!form.dob) {
      newErrors.dob =
        "Date of birth is required";
    }

    if (!form.mobile) {
      newErrors.mobile =
        "Mobile number is required";
    } else if (
      !/^\d{10}$/.test(form.mobile)
    ) {
      newErrors.mobile =
        "Mobile number must be exactly 10 digits";
    }

    return newErrors;
  };

  /* =======================================================
     NORMALIZE MOBILE
     ======================================================= */

  const normalizeMobile = (mobile) => {
    if (
      mobile === undefined ||
      mobile === null
    ) {
      return "";
    }

    let value = String(mobile)
      .trim()
      .replace(/\D/g, "");

    if (value.length > 10) {
      value = value.slice(-10);
    }

    return value;
  };

  /* =======================================================
     NORMALIZE DOB
     ======================================================= */

  const normalizeDOB = (dob) => {
    if (!dob) {
      return "";
    }

    const value =
      String(dob).trim();

    /*
      YYYY-MM-DD
    */
    if (
      /^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
      return value;
    }

    /*
      DD/MM/YYYY
    */
    if (
      /^\d{2}\/\d{2}\/\d{4}$/.test(value)
    ) {
      const [day, month, year] =
        value.split("/");

      return `${year}-${month}-${day}`;
    }

    /*
      DD-MM-YYYY
    */
    if (
      /^\d{2}-\d{2}-\d{4}$/.test(value)
    ) {
      const [day, month, year] =
        value.split("-");

      return `${year}-${month}-${day}`;
    }

    return value;
  };

  /* =======================================================
     FORMAT DOB FOR HALL TICKET
     ======================================================= */

  const formatDOB = (dob) => {
    if (!dob) {
      return "-";
    }

    const normalized =
      normalizeDOB(dob);

    if (
      /^\d{4}-\d{2}-\d{2}$/.test(
        normalized
      )
    ) {
      const [year, month, day] =
        normalized.split("-");

      return `${day}/${month}/${year}`;
    }

    return String(dob).trim();
  };

  /* =======================================================
     CLEAN CSV VALUE
     ======================================================= */

  const cleanValue = (value) => {
    if (
      value === undefined ||
      value === null
    ) {
      return "";
    }

    const cleaned =
      String(value).trim();

    if (
      cleaned === "" ||
      cleaned.toLowerCase() === "nan" ||
      cleaned.toLowerCase() === "null" ||
      cleaned.toLowerCase() === "undefined"
    ) {
      return "";
    }

    return cleaned;
  };

  /* =======================================================
     DEPARTMENT / STREAM NAME
     ======================================================= */

  const getDepartmentName = (branch) => {
    if (!branch) {
      return "-";
    }

    const value =
      cleanValue(branch);

    if (value.includes(" - ")) {
      return value
        .split(" - ")[0]
        .trim();
    }

    return value;
  };

  /* =======================================================
     SAFE FILE NAME
     ======================================================= */

  const sanitizeFileName = (value) => {
    if (!value) {
      return "TGECET2026";
    }

    return String(value)
      .trim()
      .replace(/[<>:"/\\|?*]+/g, "")
      .replace(/\s+/g, "_");
  };

  /* =======================================================
     WAIT UNTIL ALL IMAGES LOAD
     ======================================================= */

  const waitForImages = async (element) => {
    if (!element) {
      return;
    }

    const images = Array.from(
      element.querySelectorAll("img")
    );

    await Promise.all(
      images.map(
        (img) =>
          new Promise((resolve) => {
            if (img.complete) {
              resolve();
              return;
            }

            const finish = () => {
              resolve();
            };

            img.addEventListener(
              "load",
              finish,
              { once: true }
            );

            img.addEventListener(
              "error",
              finish,
              { once: true }
            );
          })
      )
    );
  };

  /* =======================================================
     LOAD CSV
     ======================================================= */

  const loadApplications = () => {
    return new Promise(
      (resolve, reject) => {
        if (applicationsCache.current) {
          resolve(
            applicationsCache.current
          );

          return;
        }

        Papa.parse(
          "/data/applications_rows.csv",
          {
            download: true,

            header: true,

            skipEmptyLines: true,

            transformHeader: (
              header
            ) =>
              header
                .replace(
                  /^\uFEFF/,
                  ""
                )
                .trim(),

            complete: (results) => {
              if (
                results.errors &&
                results.errors.length > 0
              ) {
                console.warn(
                  "CSV warnings:",
                  results.errors
                );
              }

              const validRows =
                results.data.filter(
                  (row) =>
                    row &&
                    (
                      row.registration_number ||
                      row.hall_ticket ||
                      row.candidate_name
                    )
                );

              applicationsCache.current =
                validRows;

              console.log(
                `Applications loaded: ${validRows.length}`
              );

              resolve(validRows);
            },

            error: (error) => {
              console.error(
                "CSV load error:",
                error
              );

              reject(error);
            },
          }
        );
      }
    );
  };

  /* =======================================================
     SEARCH HALL TICKET
     ======================================================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSearchError("");
    setShowTicket(false);
    setHallTicketData(null);

    const validationErrors =
      validate();

    setErrors(validationErrors);

    if (
      Object.keys(
        validationErrors
      ).length > 0
    ) {
      return;
    }

    try {
      setLoading(true);

      const applications =
        await loadApplications();

      const enteredDOB =
        normalizeDOB(form.dob);

      const enteredMobile =
        normalizeMobile(
          form.mobile
        );

      console.log(
        "Searching candidate:",
        {
          enteredDOB,
          enteredMobile,
        }
      );

      const candidate =
        applications.find(
          (row) => {
            const csvDOB =
              normalizeDOB(
                row.date_of_birth
              );

            const csvMobile =
              normalizeMobile(
                row.mobile_number
              );

            return (
              csvDOB === enteredDOB &&
              csvMobile === enteredMobile
            );
          }
        );

      if (!candidate) {
        setSearchError(
          "No application found with the entered Date of Birth and Mobile Number. Please verify your details."
        );

        return;
      }

      console.log(
        "Matched CSV Candidate:",
        candidate
      );

      const candidateData = {
        registration_number:
          cleanValue(
            candidate.registration_number
          ),

        old_hall_ticket_no:
          cleanValue(
            candidate.hall_ticket_no
          ),

        hall_ticket:
          cleanValue(
            candidate.hall_ticket
          ),

        timing:
          cleanValue(
            candidate.timing
          ),

        candidate_name:
          cleanValue(
            candidate.candidate_name
          ),

        father_name:
          cleanValue(
            candidate.father_name
          ),

        mother_name:
          cleanValue(
            candidate.mother_name
          ),

        gender:
          cleanValue(
            candidate.gender
          ),

        date_of_birth:
          cleanValue(
            candidate.date_of_birth
          ),

        category:
          cleanValue(
            candidate.category
          ),

        mobile_number:
          normalizeMobile(
            candidate.mobile_number
          ),

        branch_diploma:
          cleanValue(
            candidate.branch_diploma
          ),

        branch_entrance:
          cleanValue(
            candidate.branch_entrance
          ),

        photo_url:
          cleanValue(
            candidate.photo_url
          ),

        signature_url:
          cleanValue(
            candidate.signature_url
          ),
      };

      console.log(
        "Hall Ticket Data:",
        candidateData
      );

      setHallTicketData(
        candidateData
      );

      setShowTicket(true);

    } catch (error) {
      console.error(
        "Hall Ticket Error:",
        error
      );

      setSearchError(
        "Unable to load application data. Please verify that applications_rows.csv exists inside public/data."
      );

    } finally {
      setLoading(false);
    }
  };

  /* =======================================================
     PRINT
     ======================================================= */

  const handlePrint = () => {
    window.print();
  };

  /* =======================================================
     AUTOMATIC PDF DOWNLOAD
     ======================================================= */

  const handleDownload = async () => {
    if (
      !hallTicketRef.current ||
      !hallTicketData
    ) {
      return;
    }

    try {
      setDownloading(true);

      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      await waitForImages(
        hallTicketRef.current
      );

      const canvas =
        await html2canvas(
          hallTicketRef.current,
          {
            scale: 2,

            useCORS: true,

            allowTaint: false,

            backgroundColor:
              "#ffffff",

            logging: false,

            scrollX: 0,

            scrollY:
              -window.scrollY,

            windowWidth:
              hallTicketRef.current
                .scrollWidth,
          }
        );

      const imageData =
        canvas.toDataURL(
          "image/jpeg",
          0.98
        );

      const pdf =
        new jsPDF({
          orientation: "portrait",
          unit: "mm",
          format: "a4",
        });

      const pageWidth = 210;
      const pageHeight = 297;

      const margin = 7;

      const availableWidth =
        pageWidth -
        margin * 2;

      const availableHeight =
        pageHeight -
        margin * 2;

      let pdfImageWidth =
        availableWidth;

      let pdfImageHeight =
        (canvas.height *
          pdfImageWidth) /
        canvas.width;

      if (
        pdfImageHeight >
        availableHeight
      ) {
        pdfImageHeight =
          availableHeight;

        pdfImageWidth =
          (canvas.width *
            pdfImageHeight) /
          canvas.height;
      }

      const x =
        (pageWidth -
          pdfImageWidth) /
        2;

      const y = margin;

      pdf.addImage(
        imageData,
        "JPEG",
        x,
        y,
        pdfImageWidth,
        pdfImageHeight,
        undefined,
        "FAST"
      );

      const hallTicketNumber =
        sanitizeFileName(
          hallTicketData.hall_ticket ||
            hallTicketData.registration_number
        );

      const fileName =
        `HallTicket_${hallTicketNumber}.pdf`;

      pdf.save(fileName);

    } catch (error) {
      console.error(
        "PDF Download Error:",
        error
      );

      alert(
        "Unable to generate the Hall Ticket PDF. Please try the Print Hall Ticket option."
      );

    } finally {
      setDownloading(false);
    }
  };

  /* =======================================================
     IMAGE ERROR
     ======================================================= */

  const handleImageError = (e) => {
    e.currentTarget.style.display =
      "none";

    const fallback =
      e.currentTarget
        .nextElementSibling;

    if (fallback) {
      fallback.style.display =
        "flex";
    }
  };

  /* =======================================================
     COMMON CSS
     ======================================================= */

  const inputClass =
    "w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500";

  const buttonClass =
    "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed";

  /* =======================================================
     PAGE
     ======================================================= */

  return (
    <SiteLayout>

      {/* ===================================================
          TIMES NEW ROMAN + PRINT STYLING
          =================================================== */}

      <style>
        {`

          /* =================================================
             HALL TICKET FONT
             ONLY FONT FAMILY CHANGED
             FONT SIZES REMAIN UNCHANGED
             ================================================= */

          .hall-ticket-container,
          .hall-ticket-container * {
            font-family: "Times New Roman", Times, serif !important;
          }

          @media print {

            @page {
              size: A4 portrait;
              margin: 7mm;
            }

            html,
            body {
              background: white !important;
              margin: 0 !important;
              padding: 0 !important;
            }

            body * {
              visibility: hidden;
            }

            .print-area,
            .print-area * {
              visibility: visible;
            }

            .print-area {
              position: absolute;
              left: 0;
              top: 0;

              width: 100%;

              margin: 0 !important;

              padding: 0 !important;

              border: none !important;

              box-shadow: none !important;

              background: white !important;
            }

            .no-print {
              display: none !important;
            }

            .hall-ticket-container {
              width: 100% !important;

              max-width: none !important;

              box-shadow: none !important;

              font-family: "Times New Roman", Times, serif !important;
            }

            .hall-ticket-container * {
              font-family: "Times New Roman", Times, serif !important;
            }

            img {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }

            .instruction-section {
              break-inside: avoid;
              page-break-inside: avoid;
            }
          }
        `}
      </style>

      {/* ===================================================
          PAGE HEADER
          =================================================== */}

      <PageBanner
        title="Download Hall Ticket"
        crumbs={[
          {
            label: "Hall Ticket",
          },
        ]}
      />

      <div className="container mx-auto max-w-5xl py-12 px-4">

        {/* =================================================
            SEARCH FORM
            ================================================= */}

        <div className="no-print mb-10">

          <div className="max-w-xl mx-auto shadow-md border border-gray-200 rounded-xl bg-white">

            <div className="bg-gray-100 border-b px-6 py-4 rounded-t-xl">

              <h2 className="text-xl font-serif text-primary font-semibold">

                Search Hall Ticket

              </h2>

              <p className="text-sm text-gray-500 mt-1">

                Enter your Date of Birth and
                registered Mobile Number

              </p>

            </div>

            <div className="p-6">

              <form
                onSubmit={handleSubmit}
                className="space-y-5"
              >

                {/* ============================= */}
                {/* DATE OF BIRTH */}
                {/* ============================= */}

                <div>

                  <label className="text-sm font-medium block mb-1">

                    Date of Birth

                    <span className="text-red-500 ml-1">
                      *
                    </span>

                  </label>

                  <input
                    type="date"
                    name="dob"
                    value={form.dob}
                    onChange={handleChange}
                    className={inputClass}
                  />

                  {errors.dob && (

                    <p className="text-red-600 text-xs mt-1">

                      {errors.dob}

                    </p>

                  )}

                </div>

                {/* ============================= */}
                {/* MOBILE NUMBER */}
                {/* ============================= */}

                <div>

                  <label className="text-sm font-medium block mb-1">

                    Mobile Number

                    <span className="text-red-500 ml-1">
                      *
                    </span>

                  </label>

                  <input
                    type="tel"
                    name="mobile"
                    value={form.mobile}
                    onChange={handleChange}
                    placeholder="Enter 10 digit registered mobile number"
                    maxLength={10}
                    inputMode="numeric"
                    autoComplete="tel"
                    className={inputClass}
                  />

                  {errors.mobile && (

                    <p className="text-red-600 text-xs mt-1">

                      {errors.mobile}

                    </p>

                  )}

                </div>

                {/* ============================= */}
                {/* SEARCH ERROR */}
                {/* ============================= */}

                {searchError && (

                  <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">

                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />

                    <span>
                      {searchError}
                    </span>

                  </div>

                )}

                {/* ============================= */}
                {/* SEARCH BUTTON */}
                {/* ============================= */}

                <button
                  type="submit"
                  disabled={loading}
                  className={`${buttonClass} w-full mt-2 h-12 text-base font-bold bg-secondary text-secondary-foreground hover:bg-secondary/90`}
                >

                  {loading ? (

                    <>

                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />

                      Searching...

                    </>

                  ) : (

                    <>

                      <Search className="w-5 h-5 mr-2" />

                      Get Hall Ticket

                    </>

                  )}

                </button>

              </form>

            </div>

          </div>

        </div>

        {/* =================================================
            HALL TICKET RESULT
            ================================================= */}

        {showTicket &&
          hallTicketData && (

          <div className="space-y-5">

            {/* ============================================= */}
            {/* PRINT / DOWNLOAD BUTTONS */}
            {/* ============================================= */}

            <div className="no-print flex justify-end gap-3">

              <button
                type="button"
                onClick={handlePrint}
                className={`${buttonClass} border border-gray-300 bg-white text-primary hover:bg-gray-50 gap-2`}
              >

                <Printer className="w-4 h-4" />

                Print Hall Ticket

              </button>

              <button
                type="button"
                onClick={handleDownload}
                disabled={downloading}
                className={`${buttonClass} bg-primary text-white hover:opacity-90 gap-2`}
              >

                {downloading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />

                    Preparing PDF...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />

                    Download PDF
                  </>
                )}

              </button>

            </div>

            {/* =================================================
                HALL TICKET
                ================================================= */}

            <div className="print-area">

              <div
                ref={hallTicketRef}
                className="hall-ticket-container bg-white text-black max-w-4xl mx-auto"
              >

                {/* =============================================
                    TOP HALL TICKET BOX
                    ============================================= */}

                <div className="border border-black rounded-xl overflow-hidden">

                  {/* ===========================================
                      HEADER
                      =========================================== */}

                  <div className="relative min-h-[150px] flex items-center justify-center border-b border-black px-6">

                    {/* ======================================= */}
                    {/* OU LOGO LEFT */}
                    {/* ======================================= */}

                    <div className="absolute left-5 top-5 flex items-center justify-center">

                      <img
                        src={OU_LOGO}
                        alt="Osmania University"
                        className="w-[80px] h-[80px] object-contain"
                      />

                    </div>

                    {/* ======================================= */}
                    {/* CENTER HEADER */}
                    {/* ======================================= */}

                    <div className="text-center px-[115px] w-full">

                      <h1 className="text-[22px] leading-tight font-bold uppercase">

                        {UNIVERSITY_NAME}

                      </h1>

                      <div className="text-center mt-2">

                        <h2 className="text-[18px] leading-tight font-bold">

                          {ADMISSION_TITLE}

                        </h2>

                        <p className="text-[14px] leading-tight font-semibold mt-1">

                          {CONDUCTED_BY}

                        </p>

                      </div>

                      <h3 className="text-[23px] leading-tight font-bold mt-5">

                        {HALL_TICKET_TITLE}

                      </h3>

                    </div>

                    {/* ======================================= */}
                    {/* TGCHE LOGO RIGHT */}
                    {/* ======================================= */}

                    <div className="absolute right-5 top-5 flex items-center justify-center">

                      <img
                        src={TGCHE_LOGO}
                        alt="Telangana Council of Higher Education"
                        className="w-[82px] h-[82px] object-contain"
                      />

                    </div>

                  </div>

                  {/* ===========================================
                      CANDIDATE + EXAM DETAILS
                      =========================================== */}

                  <div className="px-4 pt-2 pb-4">

                    {/* ======================================= */}
                    {/* HALL TICKET NUMBER */}
                    {/* ======================================= */}

                    <div className="flex items-center text-[16px] mb-3">

                      <div className="w-[165px]">

                        Hall Ticket Number

                      </div>

                      <div className="font-semibold text-[20px]">

                        {hallTicketData.hall_ticket || "-"}

                      </div>

                    </div>

                    {/* =========================================
                        MAIN INFORMATION
                        ========================================= */}

                    <div className="flex gap-4">

                      {/* ===================================== */}
                      {/* LEFT CANDIDATE DETAILS */}
                      {/* ===================================== */}

                      <div className="flex-1">

                        <InfoRow
                          label="Registration Id"
                          value={
                            hallTicketData.registration_number ||
                            "-"
                          }
                        />

                        <InfoRow
                          label="Candidate's Name"
                          value={
                            hallTicketData.candidate_name ||
                            "-"
                          }
                          valueClass="uppercase"
                        />

                        <InfoRow
                          label="Father's Name"
                          value={
                            hallTicketData.father_name ||
                            "-"
                          }
                          valueClass="uppercase"
                        />

                        {/* ===================================
                            GENDER + DATE OF BIRTH
                            =================================== */}

                        <InfoPairRow
                          leftLabel="Gender"
                          leftValue={
                            hallTicketData.gender ||
                            "-"
                          }

                          rightLabel="Date of Birth"
                          rightValue={formatDOB(
                            hallTicketData.date_of_birth
                          )}
                        />

                        <InfoRow
                          label="Stream"
                          value={getDepartmentName(
                            hallTicketData.branch_entrance ||
                            hallTicketData.branch_diploma
                          )}
                          valueClass="uppercase"
                        />

                      </div>

                      {/* ===================================== */}
                      {/* CANDIDATE PHOTO + SIGNATURE */}
                      {/* ===================================== */}

                      <div className="w-[165px] flex-shrink-0">

                        {/* Candidate Photo */}

                        <div className="w-[160px] h-[185px] border border-gray-500 bg-white overflow-hidden flex items-center justify-center">

                          {hallTicketData.photo_url ? (

                            <>

                              <img
                                src={
                                  hallTicketData.photo_url
                                }
                                alt="Candidate"
                                onError={
                                  handleImageError
                                }
                                className="w-full h-full object-cover"
                              />

                              <div
                                style={{
                                  display: "none",
                                }}
                                className="w-full h-full items-center justify-center text-center text-xs px-2"
                              >

                                Candidate Photo

                              </div>

                            </>

                          ) : (

                            <div className="text-center text-xs px-2">

                              Candidate Photo

                            </div>

                          )}

                        </div>

                        {/* Candidate Signature */}

                        <div className="w-[160px] h-[42px] mt-1 bg-white overflow-hidden flex items-center justify-center">

                          {hallTicketData.signature_url ? (

                            <>

                              <img
                                src={
                                  hallTicketData.signature_url
                                }
                                alt="Candidate Signature"
                                onError={
                                  handleImageError
                                }
                                className="max-w-full max-h-full object-contain"
                              />

                              <div
                                style={{
                                  display: "none",
                                }}
                                className="w-full h-full items-center justify-center text-[10px]"
                              >

                                Candidate Signature

                              </div>

                            </>

                          ) : (

                            <div className="text-[10px] text-center">

                              Candidate Signature

                            </div>

                          )}

                        </div>

                      </div>

                      {/* ===================================== */}
                      {/* SELF ATTESTED PHOTO BOX */}
                      {/* ===================================== */}

                      <div className="w-[165px] h-[195px] flex-shrink-0 border border-black flex items-center justify-center text-center px-3">

                        <p className="text-[15px] leading-tight font-semibold">

                          Affix a self attested
                          <br />

                          similar photograph as
                          <br />

                          submitted online

                        </p>

                      </div>

                    </div>

                    {/* =========================================
                        TEST DATE + MODE
                        ========================================= */}

                    <div className="grid grid-cols-2 mt-3">

                      {/* Test Date */}

                      <div>

                        <div className="flex items-start text-[15px] min-h-[38px]">

                          <div className="w-[165px] flex-shrink-0">

                            Test Date :

                          </div>

                          <div className="font-bold">

                            {TEST_DATE}

                          </div>

                        </div>

                      </div>

                      {/* Mode */}

                      <div className="flex justify-center">

                        <div className="flex text-[15px]">

                          <span>
                            Mode of Exam :
                          </span>

                          <span className="ml-2">

                            {MODE_OF_EXAM}

                          </span>

                        </div>

                      </div>

                    </div>

                    {/* =========================================
                        TEST TIME
                        ========================================= */}

                    <div className="flex text-[15px] min-h-[45px]">

                      <div className="w-[165px] flex-shrink-0">

                        Test Time :

                      </div>

                      <div className="font-bold">

                        {hallTicketData.timing || "-"}

                      </div>

                    </div>

                    {/* =========================================
                        TEST CENTRE + CONVENER
                        ========================================= */}

                    <div className="grid grid-cols-[1fr_220px] gap-8 items-end mt-4">

                      {/* Test Centre */}

                      <div className="border border-black rounded-xl overflow-hidden">

                        <div className="grid grid-cols-[85px_1fr]">

                          <div className="border-r border-black px-2 py-2 flex items-center font-bold text-[15px] leading-tight">

                            Test
                            <br />
                            Centre

                          </div>

                          <div className="px-2 py-2 text-[14px] leading-tight">

                            {TEST_CENTRE}

                          </div>

                        </div>

                      </div>

                      {/* ===================================== */}
                      {/* PROF. P. CHANDRA SEKHAR */}
                      {/* ===================================== */}

                      <div className="flex flex-col items-center justify-end">

                        <img
                          src={
                            CONVENER_SIGNATURE
                          }
                          alt="Prof. P. Chandra Sekhar Signature"
                          className="w-[175px] h-[75px] object-contain mb-1"
                        />

                        <div className="text-center text-[14px] leading-tight">

                          <div>
                            Prof. P. Chandra Sekhar
                          </div>

                          <div>
                            Convener & Principal
                          </div>

                          <div>
                            UCE, OU
                          </div>

                        </div>

                      </div>

                    </div>

                  </div>

                </div>

                {/* =============================================
                    INSTRUCTIONS
                    ============================================= */}

                <div className="instruction-section border border-black rounded-xl mt-2 px-6 pt-1 pb-3">

                  <h3 className="text-center font-bold text-[18px] mb-3">

                    Instructions to candidates

                  </h3>

                  <ol className="list-decimal pl-7 text-[12px] leading-[1.25] space-y-[2px]">

                    <li>
                      Candidate should be present in the
                      examination hall 30 minutes before
                      the Test time.
                    </li>

                    <li>
                      Candidates will not be allowed into
                      the Examination Hall after the
                      commencement of the test and should
                      not leave the examination hall
                      before scheduled time.
                    </li>

                    <li>
                      Hall Ticket shall be produced at
                      the Entrance of the Test Centre and
                      also in the examination hall,
                      failing which the candidate will
                      not be allowed to appear for the
                      entrance test.
                    </li>

                    <li>
                      The Candidate should ensure that
                      the Hall Ticket Number and Name of
                      the Candidate are properly printed
                      in the OMR Answer Sheet provided
                      to them.
                    </li>

                    <li>
                      Answers to the questions must be
                      entered only in OMR Answer Sheet
                      by completely shading the
                      appropriate circle with Ball Point
                      Pen (Black/Blue) only.
                    </li>

                    <li>
                      One mark will be awarded for every
                      correct answer. There will be no
                      negative mark for wrong answer.
                    </li>

                    <li>
                      Candidates are required to fill
                      the relevant columns in the
                      Nominal Rolls, which will be
                      brought by the Invigilator and put
                      his/her signature.
                    </li>

                    <li>
                      Carrying of calculators,
                      Mathematical/Log Tables, any
                      electronic gadgets, Cell phones
                      and loose sheets of paper into the
                      examination hall is strictly
                      prohibited.
                    </li>

                    <li>
                      Adoption of any kind of
                      manipulation of Hall Ticket,
                      unfair means at the time of test,
                      or any act of impersonation will
                      render the candidate liable for
                      invalidation of his/her answer
                      sheet and forfeit the claim for
                      appearing for the test.
                    </li>

                    <li>
                      Issue of Hall Ticket and attending
                      the test does not automatically
                      entitle the candidate's admission.
                    </li>

                    <li>
                      Hall Ticket must be preserved till
                      the time of admission into the
                      college. Final admission is
                      subject to verification of
                      original relevant certificates as
                      per the application form.
                    </li>

                    <li>
                      No travelling expenses will be
                      paid for the journey to take up
                      the test.
                    </li>

                    <li>
                      Eligibility for writing the test
                      is purely based on the data
                      provided by the candidate subject
                      to verification at the time of
                      counselling as per the eligibility
                      conditions notified.
                    </li>

                  </ol>

                </div>

              </div>

            </div>

          </div>

        )}

      </div>

    </SiteLayout>
  );
}

/* =========================================================
   NORMAL INFORMATION ROW
   ========================================================= */

function InfoRow({
  label,
  value,
  valueClass = "",
}) {
  return (
    <div className="flex items-start min-h-[40px] text-[15px]">

      <div className="w-[165px] flex-shrink-0">

        {label} :

      </div>

      <div
        className={`font-medium break-words ${valueClass}`}
      >

        {value}

      </div>

    </div>
  );
}

/* =========================================================
   TWO VALUES IN SAME ROW
   ========================================================= */

function InfoPairRow({
  leftLabel,
  leftValue,
  rightLabel,
  rightValue,
}) {
  return (
    <div className="grid grid-cols-2 gap-x-4 min-h-[40px] text-[15px]">

      {/* Left */}

      <div className="flex items-start">

        <span className="font-normal mr-2 whitespace-nowrap">

          {leftLabel} :

        </span>

        <span className="font-medium break-words">

          {leftValue}

        </span>

      </div>

      {/* Right */}

      <div className="flex items-start">

        <span className="font-normal mr-2 whitespace-nowrap">

          {rightLabel} :

        </span>

        <span className="font-medium break-words whitespace-nowrap">

          {rightValue}

        </span>

      </div>

    </div>
  );
}