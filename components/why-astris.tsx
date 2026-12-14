import { Card } from '@/components/ui/card'
import { Lightbulb, Users, Zap, Award } from 'lucide-react'
import { ISRO_SPACE_TUTOR } from '@/lib/team'

export default function WhyAstris() {
  const reasons = [
    {
      icon: Lightbulb,
      title: 'Four kinds of work, one team',
      description: 'School clubs and space labs, stargazing trips, resort sky sessions, and our own telescopes',
    },
    {
      icon: Users,
      title: 'We run it, not just plan it',
      description: '15+ years of experience turning an idea into a programme that runs every week',
    },
    {
      icon: Zap,
      title: 'We stay after the launch',
      description: 'Schools and resorts keep working with us year after year, not just for an opening event',
    },
    {
      icon: Award,
      title: 'Proven at scale',
      description: '100+ schools, 10+ resorts and 50,000+ students a year',
    },
  ]

  return (
    <section id="about" className="dark py-20 px-4 sm:px-6 lg:px-8 bg-[var(--av-deep)] text-white">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Header */}
        <div className="space-y-2 animate-fade-in-up">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-foreground text-balance leading-tight">
            Why Astris Space?
          </h2>
          <p className="text-sm md:text-base text-foreground/70 max-w-2xl font-light">
            One team for school astronomy programmes, stargazing trips, resort sky sessions and telescopes.
          </p>
        </div>

        {/* Observatory image */}
        <div className="relative h-72 rounded-2xl overflow-hidden border border-foreground/20 group shadow-lg animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <img 
            src="/home/why-astris.webp" 
            alt="Astris Space students with space exhibition" 
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-all duration-500" />
        </div>

        {/* Reasons grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          {reasons.map((reason, idx) => {
            const Icon = reason.icon
            return (
              <div key={reason.title} className="p-4 rounded-xl bg-secondary hover:bg-secondary/70 border border-foreground/20 hover:border-foreground/40 transition-all duration-300 group cursor-pointer hover:shadow-lg hover:shadow-foreground/10">
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-lg bg-foreground/20 flex items-center justify-center flex-shrink-0 group-hover:bg-foreground/30 transition-all">
                    <Icon size={20} className="text-foreground" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm text-foreground leading-tight">{reason.title}</h3>
                    <p className="text-xs text-foreground/70 leading-snug mt-0.5">{reason.description}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Impact metrics */}
        <div className="bg-secondary border border-foreground/20 rounded-2xl p-6 md:p-8 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <h3 className="text-lg md:text-xl font-bold text-foreground mb-6 text-center">Our Impact by the Numbers</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1 text-center">
              <p className="text-2xl md:text-3xl font-black text-foreground">5+</p>
              <p className="text-xs md:text-sm text-foreground/70 leading-tight">Years as Astris</p>
            </div>
            <div className="space-y-1 text-center">
              <p className="text-2xl md:text-3xl font-black text-foreground">100+</p>
              <p className="text-xs md:text-sm text-foreground/70 leading-tight">Schools</p>
            </div>
            <div className="space-y-1 text-center">
              <p className="text-2xl md:text-3xl font-black text-foreground">50,000+</p>
              <p className="text-xs md:text-sm text-foreground/70 leading-tight">Students</p>
            </div>
            <div className="space-y-1 text-center">
              <p className="text-2xl md:text-3xl font-black text-foreground">10+</p>
              <p className="text-xs md:text-sm text-foreground/70 leading-tight">Resorts</p>
            </div>
          </div>
        </div>

        {/* ISRO Space Tutor affiliation */}
        <div
          className="flex flex-col items-center gap-4 rounded-2xl border border-foreground/20 bg-secondary p-6 md:p-8 text-center animate-fade-in-up"
          style={{ animationDelay: '0.35s' }}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-foreground/60">
            ISRO registration
          </p>
          <img
            src="/partners/isro-logo.webp"
            alt="ISRO, the Indian Space Research Organisation"
            className="h-20 w-auto object-contain"
          />
          <p className="text-base md:text-lg font-bold text-foreground">{ISRO_SPACE_TUTOR.title}</p>
          <p className="max-w-xl text-sm font-light text-foreground/70">
            {ISRO_SPACE_TUTOR.summary}
          </p>
          <a
            href={ISRO_SPACE_TUTOR.letter}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-foreground underline underline-offset-4 hover:text-accent"
          >
            Read ISRO&rsquo;s letter (PDF)
          </a>
        </div>

        {/* Key values */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-secondary border-foreground/20 p-8 hover:border-foreground/40 transition-all duration-500 hover:shadow-lg hover:shadow-foreground/10 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            <h4 className="text-lg font-bold text-foreground mb-3">Why we do it</h4>
            <p className="text-foreground/70 font-light">
              Every programme has one aim: get students looking up and asking questions about the sky, and keep them asking.
            </p>
          </Card>
          <Card className="bg-secondary border-foreground/20 p-8 hover:border-foreground/40 transition-all duration-500 hover:shadow-lg hover:shadow-foreground/10 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
            <h4 className="text-lg font-bold text-foreground mb-3">Real telescopes, trained people</h4>
            <p className="text-foreground/70 font-light">
              Every session is led by trained instructors with proper telescopes, so the sky is the lesson.
            </p>
          </Card>
          <Card className="bg-secondary border-foreground/20 p-8 hover:border-foreground/40 transition-all duration-500 hover:shadow-lg hover:shadow-foreground/10 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
            <h4 className="text-lg font-bold text-foreground mb-3">Hands-on first</h4>
            <p className="text-foreground/70 font-light">
              Telescope time, VR sessions and hands-on activities, so students learn astronomy by doing it.
            </p>
          </Card>
        </div>
      </div>
    </section>
  )
}
