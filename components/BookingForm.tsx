"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Check, Stethoscope, Siren, Sparkles, Smile, Baby, HelpCircle, Loader2, CalendarPlus, MapPin, AlertCircle, ArrowLeft, ArrowRight } from "lucide-react";
import { CLINIC, TEAM } from "@/lib/data";
import { EASE, useReducedMotion } from "./motion";
import { scrollToEl } from "@/lib/scroll";

const REASONS = [
  { id: "cleaning", label: "Cleaning & exam", icon: Stethoscope },
  { id: "pain", label: "Tooth pain / emergency", icon: Siren },
  { id: "whitening", label: "Whitening", icon: Sparkles },
  { id: "invisalign", label: "Invisalign consult", icon: Smile },
  { id: "kids", label: "Kids’ visit", icon: Baby },
  { id: "other", label: "Something else", icon: HelpCircle },
];
const DENTISTS = [{ slug: "any", name: "First available" }, ...TEAM.slice(0, 3).map((p) => ({ slug: p.slug, name: p.name, img: p.img }))];
const TIMES = ["7:30 AM", "8:00 AM", "9:30 AM", "10:45 AM", "1:00 PM", "2:15 PM", "3:30 PM", "4:45 PM"];

const detailsSchema = z.object({
  firstName: z.string().trim().min(1, "Please enter your first name"),
  lastName: z.string().trim().min(1, "Please enter your last name"),
  phone: z.string().refine((v) => v.replace(/\D/g, "").length === 10, "Enter a 10-digit US mobile number"),
  email: z.string().trim().email("Enter a valid email address"),
  dob: z.string().min(1, "Please enter a date of birth"),
  insurance: z.string().min(1, "Please choose an option"),
  notes: z.string().max(500).optional(),
  sms: z.boolean().refine((v) => v, "We need your OK to text your confirmation"),
});
type Details = z.infer<typeof detailsSchema>;

function fmtPhone(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 10);
  if (d.length < 4) return d;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}
function ymd(d: Date) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
function to24(t: string) { const [hm, ap] = t.split(" "); const parts = hm.split(":").map(Number); let h = parts[0]; const m = parts[1]; if (ap === "PM" && h !== 12) h += 12; if (ap === "AM" && h === 12) h = 0; return { h, m }; }
function availableTimes(d: Date) {
  // deterministic "booked" slots for realism
  const dow = d.getDay();
  if (dow === 0 || dow === 6) return [];
  const seed = d.getDate() * 7 + d.getMonth();
  const list = dow === 5 ? TIMES.slice(0, 5) : TIMES;
  return list.filter((_, i) => (seed + i * 3) % 5 !== 0);
}

function Chip({ selected, onClick, children, className = "" }: { selected: boolean; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <button type="button" role="radio" aria-checked={selected} onClick={onClick}
      className={`relative flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left text-[15px] font-semibold transition-all duration-300 ${selected ? "border-brand bg-brand text-white shadow-[0_10px_24px_-12px_rgba(29,78,216,.7)]" : "border-line bg-white text-ink hover:border-brand-2 hover:bg-sky-bg"} ${className}`}>
      {children}
      <AnimatePresence>
        {selected && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: "spring", stiffness: 500, damping: 22 }} className="ml-auto grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white text-brand">
            <Check className="h-3 w-3" strokeWidth={3} />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

function Field({ label, error, children, id, hint }: { label: string; error?: string; children: React.ReactNode; id: string; hint?: string }) {
  return (
    <motion.div animate={error ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }} transition={{ duration: 0.3 }}>
      <label htmlFor={id} className="mb-2 block text-[14px] font-semibold text-ink">{label}{hint && <span className="ml-1 font-normal text-ink-2">{hint}</span>}</label>
      {children}
      {error && <p id={`${id}-err`} className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-[#DC2626]"><AlertCircle className="h-3.5 w-3.5" aria-hidden />{error}</p>}
    </motion.div>
  );
}
const inputCls = (err?: unknown) => `h-[52px] w-full rounded-[10px] border bg-white px-4 text-[16px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-ink-2/50 focus:border-brand-2 focus:shadow-[0_0_0_4px_rgba(47,107,255,.15)] ${err ? "border-[#DC2626]" : "border-line"}`;

export default function BookingForm() {
  const params = useSearchParams();
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [patient, setPatient] = useState<"new" | "returning" | null>(null);
  const [forWho, setForWho] = useState<"me" | "child" | "other">("me");
  const [reason, setReason] = useState<string | null>(null);
  const [weekOffset, setWeekOffset] = useState(0);
  const [day, setDay] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [dentist, setDentist] = useState("any");
  const [stepErr, setStepErr] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<Details | null>(null);
  const live = useRef<HTMLParagraphElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<Details>({ resolver: zodResolver(detailsSchema), mode: "onBlur", defaultValues: { insurance: "", sms: false } });

  // Prefill from ?slot= / ?service=
  useEffect(() => {
    const slot = params.get("slot");
    if (slot && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(slot)) {
      const [d, t] = slot.split("T");
      const [h, m] = t.split(":").map(Number);
      const label = `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
      setDay(d); setTime(label); setReason("cleaning"); setDentist("maya");
      const diff = Math.floor((new Date(d + "T12:00").getTime() - Date.now()) / 86400000);
      setWeekOffset(Math.max(0, Math.floor(diff / 7)));
    }
    const svc = params.get("service");
    if (svc) {
      const s = svc.toLowerCase();
      setReason(s.includes("whiten") ? "whitening" : s.includes("invisalign") || s.includes("aligner") ? "invisalign" : s.includes("kid") || s.includes("first visit") ? "kids" : s.includes("emergency") || s.includes("extraction") || s.includes("root") ? "pain" : s.includes("clean") ? "cleaning" : "other");
    }
  }, [params]);

  const week = useMemo(() => {
    const start = new Date(); start.setHours(12, 0, 0, 0); start.setDate(start.getDate() + 1 + weekOffset * 7);
    return Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  }, [weekOffset]);
  const selDate = day ? new Date(day + "T12:00") : null;
  const times = selDate ? availableTimes(selDate) : [];

  const titles = ["Who’s coming?", "What do you need?", "Pick a time", "Your details"];
  const go = (n: number) => {
    setStepErr(null); setDir(n > step ? 1 : -1); setStep(n);
    if (topRef.current && topRef.current.getBoundingClientRect().top < 80) scrollToEl(topRef.current);
  };
  const next = () => {
    if (step === 0 && !patient) return setStepErr("Choose new or returning patient to continue.");
    if (step === 1 && !reason) return setStepErr("Pick what you’d like to come in for.");
    if (step === 2 && (!day || !time)) return setStepErr("Choose a day and a time.");
    go(step + 1);
  };
  useEffect(() => { if (live.current) live.current.textContent = done ? "Appointment requested." : `Step ${step + 1} of 4: ${titles[step]}`; // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, done]);

  const onSubmit = async (data: Details) => {
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 900));
    console.info("[Brightside] booking request", { patient, forWho, reason, day, time, dentist, ...data });
    setSubmitting(false); setDone(data);
    if (topRef.current) scrollToEl(topRef.current);
  };

  const downloadIcs = () => {
    if (!day || !time) return;
    const { h, m } = to24(time);
    const [Y, M, D] = day.split("-").map(Number);
    const pad = (n: number) => String(n).padStart(2, "0");
    const start = `${Y}${pad(M)}${pad(D)}T${pad(h)}${pad(m)}00`;
    const endH = h + 1;
    const end = `${Y}${pad(M)}${pad(D)}T${pad(endH)}${pad(m)}00`;
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Brightside Dental//EN", "BEGIN:VEVENT", `UID:${Date.now()}@brightsidedental.com`, `DTSTART;TZID=America/Chicago:${start}`, `DTEND;TZID=America/Chicago:${end}`,
      `SUMMARY:Dental appointment · Brightside Dental`, `LOCATION:${CLINIC.address}`, `DESCRIPTION:Questions? Call ${CLINIC.phone}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = document.createElement("a"); a.href = url; a.download = "brightside-appointment.ics"; a.click(); URL.revokeObjectURL(url);
  };

  const variants = {
    enter: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: d * 28 }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: d * -28 }),
  };
  const dentistName = DENTISTS.find((d) => d.slug === dentist)?.name ?? "First available";
  const prettyDay = selDate?.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  return (
    <div ref={topRef} className="rounded-[32px] border border-line bg-white p-5 shadow-lift sm:p-8 md:p-10">
      <p ref={live} className="sr-only" aria-live="polite" />
      {!done ? (
        <>
          <div className="flex items-center justify-between text-[13px] font-semibold text-ink-2">
            <span>Step {step + 1} of 4</span>
            <span className="hidden sm:block">Takes about 60 seconds</span>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-1.5" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-1.5 overflow-hidden rounded-full bg-line">
                <motion.div className="h-full rounded-full bg-brand" initial={false} animate={{ width: i <= step ? "100%" : "0%" }} transition={{ type: "spring", stiffness: 200, damping: 28 }} />
              </div>
            ))}
          </div>

          <motion.div layout={!reduce} transition={{ duration: 0.4, ease: EASE }} className="relative mt-8 overflow-hidden">
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              <motion.div key={step} custom={dir} variants={variants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.32, ease: [0.65, 0, 0.35, 1] }}>
                <h2 className="font-display text-[30px] font-medium tracking-[-0.025em] md:text-[36px]">{titles[step]}</h2>

                {step === 0 && (
                  <div className="mt-6 space-y-7">
                    <div role="radiogroup" aria-label="Patient type" className="grid gap-3 sm:grid-cols-2">
                      <Chip selected={patient === "new"} onClick={() => { setPatient("new"); setStepErr(null); }}><span><span className="block">New patient</span><span className="block text-[13px] font-medium opacity-70">First time at Brightside</span></span></Chip>
                      <Chip selected={patient === "returning"} onClick={() => { setPatient("returning"); setStepErr(null); }}><span><span className="block">Returning patient</span><span className="block text-[13px] font-medium opacity-70">Welcome back</span></span></Chip>
                    </div>
                    <div>
                      <p className="mb-3 text-[14px] font-semibold text-ink">Booking for</p>
                      <div role="radiogroup" aria-label="Booking for" className="flex flex-wrap gap-2">
                        {([["me", "Me"], ["child", "My child"], ["other", "Someone else"]] as const).map(([v, l]) => (
                          <button key={v} type="button" role="radio" aria-checked={forWho === v} onClick={() => setForWho(v)}
                            className={`rounded-full border px-5 py-2.5 text-[15px] font-semibold transition-all ${forWho === v ? "border-ink bg-ink text-white" : "border-line text-ink hover:border-brand-2"}`}>{l}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {step === 1 && (
                  <div className="mt-6">
                    <div role="radiogroup" aria-label="Reason for visit" className="grid gap-3 sm:grid-cols-2">
                      {REASONS.map((r) => (
                        <Chip key={r.id} selected={reason === r.id} onClick={() => { setReason(r.id); setStepErr(null); }}>
                          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${reason === r.id ? "bg-white/15" : "bg-sky-soft text-brand"}`}><r.icon className="h-4 w-4" aria-hidden /></span>
                          {r.label}
                        </Chip>
                      ))}
                    </div>
                    <AnimatePresence>
                      {reason === "pain" && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#FDE7B0] bg-[#FFF8E6] p-4 text-[14.5px] text-ink">
                            <Siren className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" aria-hidden />
                            <span>For severe pain or swelling, call us now at <a href={`tel:${CLINIC.tel}`} className="font-semibold text-brand underline">{CLINIC.phone}</a>. We hold same-day slots every morning.</span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {step === 2 && (
                  <div className="mt-6 space-y-7">
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-[14px] font-semibold text-ink">{week[0].toLocaleDateString("en-US", { month: "long", year: "numeric" })}</p>
                        <div className="flex gap-1.5">
                          <button type="button" aria-label="Previous week" disabled={weekOffset === 0} onClick={() => setWeekOffset((w) => w - 1)} className="grid h-9 w-9 place-items-center rounded-full border border-line disabled:opacity-40 hover:enabled:bg-sky-bg"><ChevronLeft className="h-4 w-4" /></button>
                          <button type="button" aria-label="Next week" disabled={weekOffset >= 3} onClick={() => setWeekOffset((w) => w + 1)} className="grid h-9 w-9 place-items-center rounded-full border border-line disabled:opacity-40 hover:enabled:bg-sky-bg"><ChevronRight className="h-4 w-4" /></button>
                        </div>
                      </div>
                      <div role="radiogroup" aria-label="Day" className="grid grid-cols-7 gap-1.5">
                        {week.map((d) => {
                          const key = ymd(d); const closed = availableTimes(d).length === 0; const sel = day === key;
                          return (
                            <button key={key} type="button" role="radio" aria-checked={sel} disabled={closed} onClick={() => { setDay(key); setTime(null); setStepErr(null); }}
                              aria-label={d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) + (closed ? ", closed" : "")}
                              className={`flex flex-col items-center rounded-2xl border py-3 transition-all ${sel ? "border-brand bg-brand text-white" : closed ? "border-transparent text-ink-2/40" : "border-line text-ink hover:border-brand-2 hover:bg-sky-bg"}`}>
                              <span className="text-[11px] font-semibold uppercase tracking-wider opacity-70">{d.toLocaleDateString("en-US", { weekday: "short" })}</span>
                              <span className="font-display mt-0.5 text-[20px] font-medium">{d.getDate()}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <AnimatePresence mode="wait">
                      {day && (
                        <motion.div key={day} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                          <p className="mb-3 text-[14px] font-semibold text-ink">Available times</p>
                          <div role="radiogroup" aria-label="Time" className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                            {times.map((t, i) => (
                              <motion.button key={t} type="button" role="radio" aria-checked={time === t} onClick={() => { setTime(t); setStepErr(null); }}
                                initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                                className={`rounded-full border py-2.5 text-[14.5px] font-semibold tabular-nums transition-all ${time === t ? "border-brand bg-brand text-white" : "border-line text-ink hover:border-brand-2 hover:bg-sky-bg"}`}>{t}</motion.button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <div>
                      <p className="mb-3 text-[14px] font-semibold text-ink">Preferred dentist <span className="font-normal text-ink-2">(optional)</span></p>
                      <div role="radiogroup" aria-label="Preferred dentist" className="flex flex-wrap gap-2">
                        {DENTISTS.map((d) => (
                          <button key={d.slug} type="button" role="radio" aria-checked={dentist === d.slug} onClick={() => setDentist(d.slug)}
                            className={`flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-4 text-[14px] font-semibold transition-all ${dentist === d.slug ? "border-brand bg-sky-soft text-brand" : "border-line text-ink hover:border-brand-2"}`}>
                            {"img" in d && d.img ? <span className="block h-7 w-7 overflow-hidden rounded-full bg-sky-soft"><Image src={d.img} alt="" width={56} height={56} className="h-7 w-7 scale-150 object-cover object-top" /></span> : <span className="grid h-7 w-7 place-items-center rounded-full bg-sky-soft text-[12px]">✦</span>}
                            {d.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <form id="details" onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 grid gap-5 sm:grid-cols-2">
                    <Field id="firstName" label="First name" error={errors.firstName?.message}><input id="firstName" autoComplete="given-name" className={inputCls(errors.firstName)} aria-invalid={!!errors.firstName} aria-describedby={errors.firstName ? "firstName-err" : undefined} {...register("firstName")} /></Field>
                    <Field id="lastName" label="Last name" error={errors.lastName?.message}><input id="lastName" autoComplete="family-name" className={inputCls(errors.lastName)} aria-invalid={!!errors.lastName} aria-describedby={errors.lastName ? "lastName-err" : undefined} {...register("lastName")} /></Field>
                    <Field id="phone" label="Mobile phone" error={errors.phone?.message}>
                      <input id="phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(512) 555-0100" className={inputCls(errors.phone)} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "phone-err" : undefined}
                        {...register("phone", { onChange: (e) => setValue("phone", fmtPhone(e.target.value)) })} />
                    </Field>
                    <Field id="email" label="Email" error={errors.email?.message}><input id="email" type="email" autoComplete="email" placeholder="you@example.com" className={inputCls(errors.email)} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-err" : undefined} {...register("email")} /></Field>
                    <Field id="dob" label={forWho === "me" ? "Date of birth" : "Patient’s date of birth"} error={errors.dob?.message}><input id="dob" type="date" className={inputCls(errors.dob)} aria-invalid={!!errors.dob} aria-describedby={errors.dob ? "dob-err" : undefined} {...register("dob")} /></Field>
                    <Field id="insurance" label="Insurance" error={errors.insurance?.message}>
                      <select id="insurance" className={inputCls(errors.insurance) + " appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23475A78%22 stroke-width=%222.5%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[right_16px_center] bg-no-repeat pr-10"} aria-invalid={!!errors.insurance} aria-describedby={errors.insurance ? "insurance-err" : undefined} {...register("insurance")}>
                        <option value="" disabled>Choose your provider</option>
                        {["Delta Dental", "Cigna", "Aetna", "MetLife", "Guardian", "United Concordia", "Humana", "Other PPO"].map((x) => <option key={x}>{x}</option>)}
                        <option value="none">I don’t have insurance</option>
                      </select>
                    </Field>
                    <div className="sm:col-span-2"><Field id="notes" label="Anything we should know?" hint="(optional)"><textarea id="notes" rows={3} placeholder="E.g. I get nervous, I’d like nitrous, my child is 4…" className={inputCls() + " h-auto py-3"} {...register("notes")} /></Field></div>
                    <div className="sm:col-span-2">
                      <label className="flex cursor-pointer items-start gap-3 text-[14.5px] text-ink-2">
                        <input type="checkbox" className="peer sr-only" {...register("sms")} aria-describedby={errors.sms ? "sms-err" : undefined} />
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border border-line bg-white text-transparent transition-colors peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-brand-2/30"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span>
                        <span>Text me my confirmation and appointment reminders. Msg & data rates may apply.</span>
                      </label>
                      {errors.sms && <p id="sms-err" className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-[#DC2626]"><AlertCircle className="h-3.5 w-3.5" aria-hidden />{errors.sms.message}</p>}
                    </div>
                    <div className="rounded-2xl bg-sky-bg p-4 text-[14px] text-ink sm:col-span-2">
                      <span className="font-semibold">{REASONS.find((r) => r.id === reason)?.label}</span> · {prettyDay} at {time} · {dentistName}
                      <button type="button" onClick={() => go(2)} className="ml-2 font-semibold text-brand underline-offset-2 hover:underline">Change</button>
                    </div>
                  </form>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>

          <AnimatePresence>{stepErr && <motion.p role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0, x: [0, -6, 6, -3, 3, 0] }} exit={{ opacity: 0 }} className="mt-5 flex items-center gap-2 text-[14px] font-medium text-[#DC2626]"><AlertCircle className="h-4 w-4" />{stepErr}</motion.p>}</AnimatePresence>

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
            <button type="button" onClick={() => go(step - 1)} className={`flex items-center gap-2 rounded-full px-4 py-3 text-[15px] font-semibold text-ink-2 hover:bg-sky-bg hover:text-ink ${step === 0 ? "invisible" : ""}`}><ArrowLeft className="h-4 w-4" /> Back</button>
            {step < 3 ? (
              <button type="button" onClick={next} className="group flex h-12 items-center gap-2 rounded-full bg-brand px-7 text-[15px] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(29,78,216,.6)] transition-all hover:shadow-lift active:scale-[.98]">
                Continue <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            ) : (
              <button type="submit" form="details" disabled={submitting} className="flex h-12 items-center gap-2 rounded-full bg-brand px-7 text-[15px] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(29,78,216,.6)] transition-all hover:shadow-lift active:scale-[.98] disabled:opacity-80">
                {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : <>Request appointment <ArrowRight className="h-4 w-4" /></>}
              </button>
            )}
          </div>
        </>
      ) : (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="py-4 text-center md:py-8">
          <svg viewBox="0 0 80 80" className="mx-auto h-20 w-20" aria-hidden>
            <motion.circle cx="40" cy="40" r="36" fill="none" stroke="#16A34A" strokeWidth="3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, ease: EASE }} />
            <motion.path d="M25 41 l10 10 l20 -22" fill="none" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, delay: 0.55, type: "spring", stiffness: 120 }} />
          </svg>
          <h2 className="font-display mt-6 text-[36px] font-medium tracking-[-0.03em] md:text-[44px]">You’re booked in, {done.firstName}!</h2>
          <p className="mx-auto mt-3 max-w-md text-[16.5px] text-ink-2">We’ll text {done.phone} within one business hour to confirm. See you soon.</p>
          <dl className="mx-auto mt-8 grid max-w-md gap-3 rounded-2xl bg-sky-bg p-5 text-left text-[15px]">
            <div className="flex justify-between gap-4"><dt className="text-ink-2">When</dt><dd className="text-right font-semibold">{prettyDay}, {time}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-2">Visit</dt><dd className="text-right font-semibold">{REASONS.find((r) => r.id === reason)?.label}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-2">With</dt><dd className="text-right font-semibold">{dentistName}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-2">Where</dt><dd className="text-right font-semibold">{CLINIC.address}</dd></div>
          </dl>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <button type="button" onClick={downloadIcs} className="flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 text-[15px] font-semibold text-white"><CalendarPlus className="h-4 w-4" /> Add to calendar</button>
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(CLINIC.mapQuery)}`} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-full border border-line px-6 text-[15px] font-semibold text-ink hover:bg-sky-bg"><MapPin className="h-4 w-4" /> Get directions</a>
          </div>
        </motion.div>
      )}
    </div>
  );
}
