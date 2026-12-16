import { Briefcase, CheckCircle2, Mail, Phone, Send, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  INQUIRY_LIMITS,
  PROJECT_INQUIRY_TIMELINES,
  PROJECT_INQUIRY_TYPES,
  validateProjectInquiryInput,
  type ProjectInquiryInput,
} from '../utils/catalogValidation';

interface ProjectInquiryModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitInquiry: (input: ProjectInquiryInput) => Promise<string>;
}

const INITIAL_FORM: ProjectInquiryInput = {
  clientName: '',
  contactInfo: '',
  projectType: 'Web App',
  timeline: 'Standard (2-4 Weeks)',
  projectBrief: '',
};

export function ProjectInquiryModal({
  open,
  onClose,
  onSubmitInquiry,
}: ProjectInquiryModalProps) {
  const [form, setForm] = useState<ProjectInquiryInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof ProjectInquiryInput, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const validation = validateProjectInquiryInput(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setSubmitting(true);
    try {
      const refId = await onSubmitInquiry(form);
      setSubmittedRef(refId);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to send your request. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setSubmitError(null);
    setSubmittedRef(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-inquiry-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm md:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#0D1426] shadow-2xl overscroll-contain"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-800 bg-[#0D1426]/95 px-4 py-3.5 backdrop-blur-md sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#22D3EE]/30 bg-[#060913] text-[#22D3EE]">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#22D3EE]">Work With OIP STUDIO</p>
              <h2
                id="project-inquiry-modal-title"
                className="font-['Outfit'] text-xl font-semibold text-[#F8FAFC]"
              >
                Start a Project
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Start a Project dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-[#131C33] text-slate-200 transition-colors hover:border-slate-500 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6">
          {submittedRef ? (
            <div className="rounded-xl border border-[#22D3EE]/40 bg-[#060913] p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#22D3EE]/40 bg-[#22D3EE]/10 text-[#22D3EE]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-['Outfit'] text-xl font-semibold text-[#F8FAFC]">
                Project Request Received
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Thank you, <span className="font-medium text-white">{form.clientName.trim()}</span>.
                OIP STUDIO has received your project brief and will contact you at{' '}
                <span className="font-['JetBrains_Mono'] text-xs text-[#22D3EE]">
                  {form.contactInfo.trim()}
                </span>
                .
              </p>
              <p className="mt-3 font-['JetBrains_Mono'] text-xs text-slate-400">
                Reference: {submittedRef}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={`mailto:oipstudio.official@gmail.com?subject=${encodeURIComponent(
                    `New ${form.projectType} Project Inquiry (${submittedRef})`
                  )}&body=${encodeURIComponent(
                    `Name: ${form.clientName}\nContact: ${form.contactInfo}\nType: ${form.projectType}\nTimeline: ${form.timeline}\n\nBrief:\n${form.projectBrief}`
                  )}`}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-700 bg-[#0D1426] px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE]"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Also Send via Email</span>
                </a>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[40px] items-center rounded-lg bg-[#22D3EE] px-4 py-2 text-xs font-semibold text-[#060913] transition-colors hover:bg-[#67E8F9] cursor-pointer"
                >
                  Submit Another Project
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-sm leading-relaxed text-slate-300">
                Tell us about the app or website you want to build. Our studio will review your
                brief and get back to you promptly.
              </p>

              {submitError && (
                <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                  {submitError}
                </p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300">Your Name</label>
                  <input
                    type="text"
                    required
                    maxLength={INQUIRY_LIMITS.clientNameMax}
                    value={form.clientName}
                    onChange={(e) => setForm((prev) => ({ ...prev, clientName: e.target.value }))}
                    placeholder="e.g., Kasun Perera"
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-[#F8FAFC] outline-none focus:border-[#22D3EE]"
                  />
                  {errors.clientName && (
                    <p className="mt-1 text-xs text-rose-300">{errors.clientName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Email or Phone Number
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={INQUIRY_LIMITS.contactInfoMax}
                    value={form.contactInfo}
                    onChange={(e) => setForm((prev) => ({ ...prev, contactInfo: e.target.value }))}
                    placeholder="e.g., 071XXXXXXX or name@gmail.com"
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-[#F8FAFC] outline-none focus:border-[#22D3EE]"
                  />
                  {errors.contactInfo && (
                    <p className="mt-1 text-xs text-rose-300">{errors.contactInfo}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">Project Type</label>
                  <select
                    value={form.projectType}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        projectType: e.target.value as ProjectInquiryInput['projectType'],
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-[#F8FAFC] outline-none focus:border-[#22D3EE]"
                  >
                    {PROJECT_INQUIRY_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">Timeline</label>
                  <select
                    value={form.timeline}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        timeline: e.target.value as ProjectInquiryInput['timeline'],
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-[#F8FAFC] outline-none focus:border-[#22D3EE]"
                  >
                    {PROJECT_INQUIRY_TIMELINES.map((timeline) => (
                      <option key={timeline} value={timeline}>
                        {timeline}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-slate-300">
                    Project Brief / Requirements
                  </label>
                  <span className="font-['JetBrains_Mono'] text-[11px] text-slate-400">
                    {form.projectBrief.trim().length}/{INQUIRY_LIMITS.projectBriefMax}
                  </span>
                </div>
                <textarea
                  rows={4}
                  required
                  maxLength={INQUIRY_LIMITS.projectBriefMax}
                  value={form.projectBrief}
                  onChange={(e) => setForm((prev) => ({ ...prev, projectBrief: e.target.value }))}
                  placeholder="Describe the app, website, or design work you would like us to create..."
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-[#F8FAFC] outline-none focus:border-[#22D3EE]"
                />
                {errors.projectBrief && (
                  <p className="mt-1 text-xs text-rose-300">{errors.projectBrief}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
                <a
                  href="tel:0715818709"
                  className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#22D3EE]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>Direct Call: 0715818709</span>
                </a>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[40px] rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#22D3EE] px-5 py-2 text-xs font-semibold text-[#060913] transition-colors hover:bg-[#67E8F9] disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{submitting ? 'Submitting...' : 'Submit Project Brief'}</span>
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
