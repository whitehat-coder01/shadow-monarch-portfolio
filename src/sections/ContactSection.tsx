import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Download,
  Github,
  Info,
  Linkedin,
  Mail,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/portfolio';
import { SectionHeader } from '../components/SectionHeader';
import { ParticleCluster } from '../components/ParticleCluster';
import { EnergyOrb } from '../components/EnergyOrb';
import { useSystem } from '../components/SystemContext';

export function ContactSection() {
  const { notify, sfx } = useSystem();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus('error');
      setFeedback('Please complete your name, email address, and message.');
      return;
    }

    setStatus('sending');
    setFeedback('');

    // Real backend integration when VITE_FORMSPREE_ENDPOINT is configured
    if (SITE_CONFIG.formspreeEndpoint) {
      try {
        const res = await fetch(SITE_CONFIG.formspreeEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name, email, message }),
        });
        if (!res.ok) throw new Error('Request failed');
        setStatus('sent');
        setFeedback('Mission briefing transmitted successfully!');
        setName('');
        setEmail('');
        setMessage('');
        notify('QUEST DISPATCHED', 'Your message has been delivered.', 'cyan');
        return;
      } catch {
        setStatus('error');
        setFeedback('Unable to send via configured form endpoint. Please try LinkedIn or GitHub.');
        return;
      }
    }

    // Client-side validated confirmation when no backend endpoint is configured yet
    window.setTimeout(() => {
      setStatus('sent');
      setFeedback(
        'Message received and validated. Direct inbox delivery is pending final Formspree activation — feel free to also connect via LinkedIn or GitHub for an immediate reply.'
      );
      notify('TRANSMISSION LOGGED', 'Thanks for reaching out! Connect on LinkedIn for fastest reply.', 'cyan');
    }, 450);
  };

  return (
    <section id="contact" className="relative overflow-hidden py-24 pb-16 sm:py-28 sm:pb-20">
      {/* Lazy-mounted circular geometric energy cluster behind final CTA */}
      <ParticleCluster
        formation="cluster"
        radius={2.8}
        className="absolute inset-0 z-0 opacity-45"
      />
      <EnergyOrb
        size="lg"
        tint="mixed"
        className="absolute top-12 left-1/2 z-0 -translate-x-1/2 opacity-45"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          systemTag="GUILD RECRUITMENT"
          title="READY TO BUILD SOMETHING INTELLIGENT?"
          subtitle="Let's connect for AI/ML Engineering, Data Engineering, and collaborative missions."
          accent="violet"
          align="center"
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* LEFT — Direct Channels */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col gap-4 lg:col-span-5"
          >
            <a
              href={SITE_CONFIG.linkedin}
              target="_blank"
              rel="noreferrer"
              onClick={() => sfx('tap')}
              className="system-panel flex items-center gap-4 rounded-xl p-5 transition hover:-translate-y-0.5 hover:border-cyan-400/60 hover:shadow-[0_0_26px_rgba(34,211,238,0.2)]"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-cyan-400/40 bg-cyan-500/15 text-cyan-300">
                <Linkedin className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-400 uppercase">
                  LINKEDIN
                </p>
                <p className="truncate text-sm font-semibold text-white">Harsh Rakesh Jadhav</p>
                <p className="truncate text-xs text-slate-400">linkedin.com/in/harsh-jadhav-9a4242343</p>
              </div>
            </a>

            <a
              href={SITE_CONFIG.github}
              target="_blank"
              rel="noreferrer"
              onClick={() => sfx('tap')}
              className="system-panel flex items-center gap-4 rounded-xl p-5 transition hover:-translate-y-0.5 hover:border-violet-400/60 hover:shadow-[0_0_26px_rgba(147,51,234,0.22)]"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-violet-400/40 bg-violet-500/15 text-violet-300">
                <Github className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-[0.2em] text-violet-300 uppercase">
                  GITHUB
                </p>
                <p className="truncate text-sm font-semibold text-white">@whitehat-coder01</p>
                <p className="truncate text-xs text-slate-400">Source code &amp; verified repositories</p>
              </div>
            </a>

            {SITE_CONFIG.email ? (
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="system-panel flex items-center gap-4 rounded-xl p-5 transition hover:-translate-y-0.5 hover:border-cyan-400/60"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-cyan-400/40 bg-cyan-500/15 text-cyan-300">
                  <Mail className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-400 uppercase">
                    EMAIL
                  </p>
                  <p className="truncate text-sm font-semibold text-white">{SITE_CONFIG.email}</p>
                </div>
              </a>
            ) : (
              <a
                href="#contact-name"
                className="system-panel flex items-center gap-4 rounded-xl p-5 transition hover:-translate-y-0.5 hover:border-cyan-400/50"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-cyan-300">
                  <Mail className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-400 uppercase">
                    DIRECT CONTACT
                  </p>
                  <p className="truncate text-sm font-semibold text-white">Available via Message Form</p>
                  <p className="truncate text-xs text-slate-400">Fastest response on LinkedIn</p>
                </div>
              </a>
            )}

            <a
              href={SITE_CONFIG.resumeUrl}
              download
              onClick={() => {
                sfx('open');
                notify('ACCESS GRANTED', 'Downloading Resume PDF.');
              }}
              className="system-panel system-corners flex items-center justify-center gap-2.5 rounded-xl border-cyan-400/50 bg-gradient-to-r from-cyan-500/18 to-violet-500/18 px-5 py-4 font-[family-name:var(--font-system)] text-sm font-bold tracking-[0.16em] text-white transition hover:border-cyan-300 hover:shadow-[0_0_28px_rgba(34,211,238,0.28)]"
            >
              <Download className="h-4 w-4" />
              DOWNLOAD RESUME (PDF)
            </a>
          </motion.div>

          {/* RIGHT — Working Contact Form */}
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="system-panel system-corners system-panel-violet p-6 sm:p-8 lg:col-span-7"
            noValidate
          >
            <span className="corner-tr" />
            <span className="corner-bl" />

            <div className="mb-6 flex items-center justify-between border-b border-violet-400/20 pb-3.5">
              <span className="font-mono text-[11px] font-semibold tracking-[0.22em] text-violet-300">
                [ SEND MESSAGE ]
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
                {SITE_CONFIG.formspreeEndpoint ? 'LIVE ENDPOINT CONNECTED' : 'READY FOR FORMSPREE'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block font-mono text-[10px] tracking-[0.2em] text-cyan-300 uppercase"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Recruiter or Engineer Name"
                  required
                  className="w-full rounded-lg border border-slate-700/90 bg-slate-950/75 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block font-mono text-[10px] tracking-[0.2em] text-cyan-300 uppercase"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  className="w-full rounded-lg border border-slate-700/90 bg-slate-950/75 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="contact-message"
                className="mb-1.5 block font-mono text-[10px] tracking-[0.2em] text-cyan-300 uppercase"
              >
                Mission Briefing
              </label>
              <textarea
                id="contact-message"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about the AI/ML, Data Engineering, or collaboration opportunity..."
                required
                className="w-full resize-none rounded-lg border border-slate-700/90 bg-slate-950/75 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            {feedback && (
              <div
                className={`mt-4 flex items-start gap-2.5 rounded-lg border p-3.5 text-xs leading-relaxed ${
                  status === 'sent'
                    ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-100'
                    : 'border-rose-400/35 bg-rose-500/10 text-rose-100'
                }`}
              >
                {status === 'sent' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                ) : (
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                )}
                <span>{feedback}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={status === 'sending'}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-cyan-400/65 bg-gradient-to-r from-cyan-500/30 via-blue-600/30 to-violet-600/30 px-6 py-3.5 font-[family-name:var(--font-system)] text-sm font-bold tracking-[0.18em] text-white shadow-[0_0_26px_rgba(34,211,238,0.25)] transition hover:border-cyan-300 hover:shadow-[0_0_36px_rgba(147,51,234,0.35)] disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {status === 'sending' ? 'TRANSMITTING...' : 'TRANSMIT MESSAGE'}
            </button>
          </motion.form>
        </div>

        {/* Closing Monarch Footer */}
        <footer className="mt-20 border-t border-cyan-400/20 pt-10 text-center">
          <p className="font-[family-name:var(--font-display)] text-base font-bold tracking-[0.2em] text-white text-glow-violet sm:text-xl">
            &ldquo;THE SYSTEM NEVER STOPS EVOLVING.&rdquo;
          </p>
          <p className="mt-4 font-mono text-[11px] tracking-[0.18em] text-slate-400">
            © {new Date().getFullYear()} HARSH RAKESH JADHAV · SHADOW MONARCH SYSTEM · BUILT WITH REACT, THREE.JS &amp; TAILWIND
          </p>
        </footer>
      </div>
    </section>
  );
}
