'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Check,
  ShieldCheck,
  Send,
  AlertCircle,
  Clock,
  MapPin,
  IndianRupee,
  Phone,
} from 'lucide-react'
import { ASTRO, ASTRO_CONTACT, astroPricing } from '@/lib/astrophotography-data'
import ScrollReveal from '@/components/astroventure/scroll-reveal'
import { cn } from '@/lib/utils'
import { trackConversion } from '@/lib/analytics'

const schema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name'),
  phone: z
    .string()
    .trim()
    .min(7, 'Enter a valid phone number')
    .regex(/^[0-9+\-\s()]+$/, 'Enter a valid phone number'),
  email: z.string().trim().email('Enter a valid email address'),
  city: z.string().trim().min(2, 'Enter your city'),
  participants: z.coerce.number().int().min(1, 'At least 1').max(20, 'Max 20 — contact us for groups'),
  boarding: z.string().min(1, 'Select a package'),
  batch: z.string().min(1, 'Select a batch'),
  experience: z.string().optional().or(z.literal('')),
  rental: z.boolean().optional(),
  notes: z.string().max(1000).optional().or(z.literal('')),
  consent: z.literal(true, { errorMap: () => ({ message: 'Please accept to continue' }) }),
  company: z.string().max(0).optional().or(z.literal('')), // honeypot
})

type FormValues = z.infer<typeof schema>

const inputCls =
  'w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition-all duration-200 focus:border-[var(--av-gold)]/70 focus:bg-white/[0.07] focus:ring-2 focus:ring-[var(--av-gold)]/20'
const labelCls = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-white/55'
const errCls = 'mt-1 flex items-center gap-1 text-xs text-red-300'

const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/astriseducation@gmail.com'

/**
 * Enquiries go to WhatsApp, with email as the safety net.
 *
 * The email still fires because it is the only leg that cannot be abandoned:
 * once fetch() is away the lead is captured whether or not the customer ever
 * reaches WhatsApp. The WhatsApp hand-off is the leg that actually starts a
 * conversation, so it is attempted first and, if the browser blocks the popup,
 * offered as a plain link on the success screen — an anchor the customer taps
 * is never blocked.
 */
function whatsappMessage(d: FormValues, tierLabel: string): string {
  return [
    `Hi Astris — I'd like to book the ${ASTRO.name}.`,
    '',
    `Batch: ${d.batch}`,
    `Package: ${tierLabel}`,
    `Participants: ${d.participants}`,
    '',
    `Name: ${d.fullName}`,
    `Phone: ${d.phone}`,
    `Email: ${d.email}`,
    `City: ${d.city}`,
    d.experience ? `Experience: ${d.experience}` : '',
    d.rental ? 'Interested in equipment rental: Yes' : '',
    d.notes ? `Notes: ${d.notes}` : '',
  ].filter(Boolean).join('\n')
}

function whatsappUrl(text: string): string {
  return `https://wa.me/${ASTRO_CONTACT.whatsapp}?text=${encodeURIComponent(text)}`
}

export default function AstroBooking() {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  /** Kept so the success screen can offer the hand-off if the popup was blocked. */
  const [waLink, setWaLink] = useState('')
  const [waOpened, setWaOpened] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      participants: 1,
      boarding: '',
      // With one departure open there is nothing to choose between, and an
      // empty required field is just a validation error waiting to happen.
      batch: ASTRO.batches.length === 1 ? ASTRO.batches[0].label : '',
      rental: false,
    },
  })

  const onSubmit = async (data: FormValues) => {
    setStatus('submitting')
    setErrorMsg('')

    if (data.company && data.company.length > 0) {
      setStatus('success')
      reset()
      return
    }

    const tier = astroPricing.find((p) => p.id === data.boarding)
    const tierLabel = tier ? `${tier.route} — ${tier.amountLabel}` : data.boarding

    // Build and open WhatsApp BEFORE any await. After an await the browser no
    // longer treats this as part of the click, and blocks the window.
    const link = whatsappUrl(whatsappMessage(data, tierLabel))
    setWaLink(link)
    let opened = false
    try {
      const w = window.open(link, '_blank', 'noopener,noreferrer')
      opened = Boolean(w)
    } catch {
      opened = false
    }
    setWaOpened(opened)
    trackConversion('generate_lead', { form: 'ladakh_astrophotography_booking' })

    // The hand-off has happened, so say so now. Waiting on the backup email
    // left the customer watching a spinner for six seconds after WhatsApp had
    // already opened in front of them.
    if (opened) {
      setStatus('success')
      reset()
    }

    try {
      const res = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `New Astrophotography Expedition booking — ${data.fullName}`,
          _template: 'table',
          _captcha: 'false',
          _replyto: data.email,
          _honey: data.company || '',
          Expedition: ASTRO.name,
          'Full Name': data.fullName,
          Phone: data.phone,
          Email: data.email,
          City: data.city,
          Participants: String(data.participants),
          Package: tierLabel,
          Batch: data.batch,
          Experience: data.experience || '—',
          'Equipment Rental': data.rental ? 'Yes — interested' : 'No',
          Notes: data.notes || '—',
        }),
      })
      const json = await res.json().catch(() => ({} as { success?: string | boolean }))
      const ok = res.ok && (json.success === 'true' || json.success === true)
      if (!ok) {
        // The copy of the lead we keep for ourselves did not send. That is
        // ours to chase, and it is not a reason to tell someone whose
        // WhatsApp just opened that their enquiry failed.
        console.error('[astro-booking] backup email failed; WhatsApp hand-off', opened ? 'opened' : 'was blocked')
      }
      if (!opened) { setStatus('success'); reset() }
    } catch (e) {
      console.error('[astro-booking] backup email threw', e)
      // If WhatsApp opened we already showed success, and the enquiry is on
      // its way regardless. Only a blocked popup AND a failed email is a
      // genuine dead end worth reporting.
      if (!opened) {
        setStatus('error')
        setErrorMsg('We could not send that automatically. Please message us on WhatsApp instead.')
      }
    }
  }

  return (
    <section
      id="book"
      className="relative scroll-mt-20 overflow-hidden bg-gradient-to-b from-[var(--av-deep)] via-black to-[var(--av-deep)] py-24 sm:py-32"
    >
      <div className="pointer-events-none absolute right-0 top-1/4 h-80 w-80 rounded-full bg-[var(--av-nebula)] opacity-15 blur-[130px]" />
      <div className="pointer-events-none absolute left-0 bottom-1/4 h-72 w-72 rounded-full bg-[var(--av-aurora)] opacity-10 blur-[130px]" />

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <ScrollReveal className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--av-gold)]/30 bg-[var(--av-gold)]/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-[var(--av-gold)]">
            {ASTRO.seatsLabel} · Registrations Open
          </span>
          <h2 className="font-display mx-auto mt-5 max-w-2xl text-balance text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
            Reserve Your Seat on the Expedition
          </h2>

          {/* Key facts */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-medium text-white/85">
              <Clock size={14} className="text-[var(--av-gold)]" /> {ASTRO.durationLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-medium text-white/85">
              <MapPin size={14} className="text-[var(--av-gold)]" /> {ASTRO.locationsLabel}
            </span>
          </div>

          {/* Pricing tiers */}
          <div className="mx-auto mt-6 grid max-w-xl gap-3 sm:grid-cols-2">
            {astroPricing.map((p) => (
              <div key={p.id} className="rounded-2xl border border-white/12 bg-white/[0.04] p-5 text-left">
                <p className="text-xs font-semibold uppercase tracking-wide text-white/55">{p.route}</p>
                <p className="font-display mt-1 flex items-center gap-1 text-2xl font-semibold text-white">
                  <IndianRupee size={18} className="text-[var(--av-gold)]" />
                  {p.amountLabel.replace('₹', '')}
                </p>
                <p className="mt-1 text-xs text-white/50">{p.tagline}</p>
              </div>
            ))}
          </div>

          <p className="mt-6 flex items-center justify-center gap-2 text-sm text-white/60">
            <Phone size={14} className="text-[var(--av-gold)]" />
            Prefer to talk? Call or WhatsApp{' '}
            <a
              href={`tel:${ASTRO_CONTACT.bookingPhone.replace(/\s/g, '')}`}
              className="font-semibold text-[var(--av-gold)] underline-offset-2 hover:underline"
            >
              {ASTRO_CONTACT.bookingPhone}
            </a>
          </p>
        </ScrollReveal>

        {/* Form */}
        <ScrollReveal className="mx-auto mt-12 max-w-2xl">
          <div className="glass-strong rounded-3xl p-6 sm:p-8">
            {status === 'success' ? (
              <div className="flex flex-col items-center py-10 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/30">
                  <Check size={32} />
                </span>
                <h3 className="font-display mt-5 text-2xl font-semibold text-white">
                  {waOpened ? 'Finish on WhatsApp' : 'Booking request received'}
                </h3>
                <p className="mt-2 max-w-md text-sm font-light text-white/65">
                  {waOpened
                    ? 'We have opened WhatsApp with your details already filled in — press send there and we will reply within 24 hours.'
                    : 'We have your enquiry. Send it on WhatsApp as well and we can confirm your seat straight away.'}
                </p>

                {/* An anchor, not a scripted popup — this one can never be
                    blocked, so there is always a way through. */}
                {waLink && (
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-7 py-3 text-sm font-semibold text-black transition hover:brightness-110"
                  >
                    <Send size={16} />
                    {waOpened ? 'Reopen WhatsApp' : 'Send on WhatsApp'}
                  </a>
                )}

                <button
                  onClick={() => { setStatus('idle'); setWaLink(''); setWaOpened(false) }}
                  className="mt-4 rounded-full border border-white/20 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Submit another request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                {/* Honeypot */}
                <div className="absolute -left-[9999px]" aria-hidden="true">
                  <label htmlFor="company">Company (leave blank)</label>
                  <input id="company" type="text" tabIndex={-1} autoComplete="off" {...register('company')} />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelCls} htmlFor="fullName">Full name</label>
                    <input id="fullName" className={inputCls} placeholder="Your name" {...register('fullName')} />
                    {errors.fullName && <p className={errCls}><AlertCircle size={12} />{errors.fullName.message}</p>}
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="phone">Phone</label>
                    <input id="phone" className={inputCls} placeholder="+91 ..." {...register('phone')} />
                    {errors.phone && <p className={errCls}><AlertCircle size={12} />{errors.phone.message}</p>}
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="email">Email</label>
                    <input id="email" type="email" className={inputCls} placeholder="you@email.com" {...register('email')} />
                    {errors.email && <p className={errCls}><AlertCircle size={12} />{errors.email.message}</p>}
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="city">City</label>
                    <input id="city" className={inputCls} placeholder="Your city" {...register('city')} />
                    {errors.city && <p className={errCls}><AlertCircle size={12} />{errors.city.message}</p>}
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="participants">Participants</label>
                    <input id="participants" type="number" min={1} max={20} className={inputCls} {...register('participants')} />
                    {errors.participants && <p className={errCls}><AlertCircle size={12} />{errors.participants.message}</p>}
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="boarding">Package</label>
                    <select id="boarding" className={cn(inputCls, 'appearance-none')} defaultValue="" {...register('boarding')}>
                      <option value="" disabled className="bg-[var(--av-deep)]">Select a package</option>
                      {astroPricing.map((p) => (
                        <option key={p.id} value={p.id} className="bg-[var(--av-deep)]">
                          {p.route} — {p.amountLabel}
                        </option>
                      ))}
                    </select>
                    {errors.boarding && <p className={errCls}><AlertCircle size={12} />{errors.boarding.message}</p>}
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="batch">Preferred batch</label>
                    <select
                      id="batch"
                      className={cn(inputCls, 'appearance-none')}
                      {...register('batch')}
                    >
                      <option value="" disabled className="bg-[var(--av-deep)]">Select a batch</option>
                      {ASTRO.batches.map((b) => (
                        <option key={b.id} value={b.label} className="bg-[var(--av-deep)]">
                          {b.label}
                        </option>
                      ))}
                    </select>
                    {errors.batch && <p className={errCls}><AlertCircle size={12} />{errors.batch.message}</p>}
                    {/* Why these dates, and why the window is longer than the
                        programme. Both are questions a customer would
                        otherwise have to ask. */}
                    {ASTRO.batches.length === 1 && (
                      <div className="mt-2 space-y-1">
                        <p className="text-[11px] leading-relaxed text-[var(--av-gold)]/80">
                          {ASTRO.batches[0].note}
                        </p>
                        <p className="text-[11px] leading-relaxed text-white/40">
                          {ASTRO.batches[0].programmeNote}
                        </p>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="experience">
                      Experience level <span className="font-normal normal-case text-white/35">(optional)</span>
                    </label>
                    <select id="experience" className={cn(inputCls, 'appearance-none')} defaultValue="" {...register('experience')}>
                      <option value="" className="bg-[var(--av-deep)]">Prefer not to say</option>
                      <option value="Beginner" className="bg-[var(--av-deep)]">Beginner</option>
                      <option value="Intermediate" className="bg-[var(--av-deep)]">Intermediate</option>
                      <option value="Advanced" className="bg-[var(--av-deep)]">Advanced</option>
                    </select>
                  </div>
                </div>

                <label className="flex items-start gap-3 text-sm text-white/70">
                  <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/30 bg-white/10 accent-[var(--av-gold)]" {...register('rental')} />
                  <span>I’m interested in renting equipment (₹2,000–₹3,000 per day, limited availability).</span>
                </label>

                <div>
                  <label className={labelCls} htmlFor="notes">Anything we should know? <span className="font-normal normal-case text-white/35">(optional)</span></label>
                  <textarea id="notes" rows={3} className={inputCls} placeholder="Your gear, goals, dietary needs, questions…" {...register('notes')} />
                </div>

                <label className="flex items-start gap-3 text-xs leading-relaxed text-white/65">
                  <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/30 bg-white/10 accent-[var(--av-gold)]" {...register('consent')} />
                  <span>
                    I agree to be contacted about the Astroventure Astrophotography Expedition and
                    accept that seats and rental gear are confirmed on a first-come basis.
                  </span>
                </label>
                {errors.consent && <p className={errCls}><AlertCircle size={12} />{errors.consent.message}</p>}

                {status === 'error' && (
                  <div className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
                    <p className="flex items-center gap-2"><AlertCircle size={16} /> {errorMsg}</p>
                    {/* Never dead-end a lead. If the automatic route failed,
                        hand them a link that works without any scripting. */}
                    {waLink && (
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-semibold text-black transition hover:brightness-110"
                      >
                        <Send size={14} /> Send on WhatsApp instead
                      </a>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="group flex w-full items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-black shadow-[0_10px_40px_-10px_rgba(255,255,255,0.5)] transition-all duration-300 hover:bg-[var(--av-gold)] hover:shadow-[0_14px_44px_-10px_var(--av-gold)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === 'submitting' ? 'Sending…' : 'Reserve My Seat'}
                  <Send size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                </button>

                <p className="flex items-center justify-center gap-1.5 text-center text-xs text-white/45">
                  <ShieldCheck size={13} className="text-[var(--av-gold)]" />
                  Your details are only used to plan your expedition.
                </p>
              </form>
            )}
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
