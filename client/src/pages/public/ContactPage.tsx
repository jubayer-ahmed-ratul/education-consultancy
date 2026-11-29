import { useState, type FormEvent } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { PageHero } from '../../components/PageHero';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../lib/api-client';

interface ContactPageData {
  headerTitle: string;
  headerSubtitle: string;
  address: string;
  phones: string[];
  whatsappNumber?: string | null;
  emails: string[];
  officeHours: string;
  mapLatitude: number;
  mapLongitude: number;
  mapAddress: string;
  mapEmbedUrl?: string | null;
  ctaHeading: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
}

const DEFAULT_MAP_EMBED =
  'https://maps.google.com/maps?q=23.7937,90.4066&z=15&output=embed';

export default function ContactPage() {
  const { addToast } = useToast();
  const { data, isLoading } = useQuery({
    queryKey: ['public-contact-page'],
    queryFn: () => apiRequest<ContactPageData | null>('/content/contact-page'),
  });

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const inquiryMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<{ referenceNumber: string }>('/inquiries', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (res) => {
      setSubmittedRef(res.data.referenceNumber);
      setFirstName('');
      setLastName('');
      setEmail('');
      setPhone('');
      setMessage('');
      addToast('success', `Inquiry submitted: ${res.data.referenceNumber}`);
    },
    onError: (err) =>
      addToast('error', err instanceof Error ? err.message : 'Could not submit inquiry.'),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    inquiryMutation.mutate({
      studentFirstName: firstName,
      studentLastName: lastName,
      studentEmail: email,
      studentPhone: phone || undefined,
      currentEducationLevel: "Bachelor's / HSC",
      category: 'general',
      message,
    });
  }

  const contact = data?.data;
  const mapSrc =
    contact?.mapEmbedUrl?.trim() ||
    (contact?.mapLatitude && contact?.mapLongitude
      ? `https://maps.google.com/maps?q=${contact.mapLatitude},${contact.mapLongitude}&z=15&output=embed`
      : DEFAULT_MAP_EMBED);

  if (isLoading) {
    return (
      <div className="mx-auto w-11/12 max-w-[1440px] space-y-6 pt-12 pb-16">
        <div className="h-44 animate-pulse rounded-3xl bg-zinc-200/70" />
        <div className="h-72 animate-pulse rounded-2xl bg-zinc-200/70" />
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] pb-16">
      <Helmet>
        <title>{contact?.seoTitle || 'Contact Us'} — StudySphere</title>
        {contact?.seoDescription && <meta name="description" content={contact.seoDescription} />}
      </Helmet>

      <PageHero
        eyebrow={
          <>
            <MapPin className="h-3.5 w-3.5" /> Admissions Desk
          </>
        }
        title={contact?.headerTitle || 'Contact StudySphere'}
        subtitle={
          contact?.headerSubtitle ||
          'Speak directly with our admissions counselors in Dhaka or schedule an online consultation.'
        }
      />

      <div className="mx-auto w-11/12 max-w-[1440px] space-y-10 py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Contact Info */}
          <div className="space-y-5 lg:col-span-5">
            <div className="space-y-5 rounded-2xl bg-white p-6 ring-1 ring-zinc-950/10 sm:p-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-600">
                  Office &amp; Support
                </span>
                <h2 className="mt-1 font-display text-2xl font-bold text-zinc-950">
                  Visit or Reach Out
                </h2>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="font-semibold text-zinc-950">Office Address</div>
                    <div className="text-zinc-700">
                      {contact?.address || 'Banani, Road 11, Dhaka 1213, Bangladesh'}
                    </div>
                  </div>
                </div>

                {Boolean(contact?.phones?.length) && (
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                      <Phone className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="font-semibold text-zinc-950">Phone</div>
                      {contact!.phones.map((p) => (
                        <div key={p} className="font-mono text-xs text-zinc-700">
                          {p}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {contact?.whatsappNumber && (
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                      <MessageCircle className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="font-semibold text-zinc-950">WhatsApp Advisory</div>
                      <a
                        href={`https://wa.me/${contact.whatsappNumber.replace(/[^\d]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-xs font-semibold text-teal-700 hover:underline"
                      >
                        {contact.whatsappNumber}
                      </a>
                    </div>
                  </div>
                )}

                {Boolean(contact?.emails?.length) && (
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                      <Mail className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="font-semibold text-zinc-950">Email</div>
                      {contact!.emails.map((e) => (
                        <div key={e} className="text-zinc-700">
                          {e}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                    <Clock className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="font-semibold text-zinc-950">Office Hours</div>
                    <div className="text-zinc-700">
                      {contact?.officeHours || 'Sun–Thu: 10:00 AM – 6:30 PM'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Quick Consultation Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl bg-white p-6 ring-1 ring-zinc-950/10 sm:p-8">
              <div className="mb-6">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-600">
                  Free Assessment
                </span>
                <h2 className="mt-1 font-display text-2xl font-bold text-zinc-950">
                  {contact?.ctaHeading || 'Send Us a Message'}
                </h2>
                <p className="mt-1 text-sm text-zinc-600">
                  Share your study goals and our counselors will respond within one business day.
                </p>
              </div>

              {submittedRef ? (
                <div className="space-y-3 rounded-2xl bg-teal-50 p-6 text-teal-900 ring-1 ring-teal-200">
                  <div className="flex items-center gap-2 font-display text-lg font-bold">
                    <CheckCircle2 className="h-5 w-5 text-teal-600" />
                    Inquiry Received
                  </div>
                  <p className="text-sm">
                    Reference ID: <span className="font-mono font-bold">{submittedRef}</span>. Our
                    admissions team will contact you shortly.
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setSubmittedRef(null)}
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      required
                      placeholder="First Name *"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                    <Input
                      required
                      placeholder="Last Name *"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      type="email"
                      required
                      placeholder="Email Address *"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    <Input
                      placeholder="Phone / WhatsApp"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <Textarea
                    required
                    rows={4}
                    placeholder="Tell us your preferred country, degree level, or question... *"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                  <Button
                    type="submit"
                    disabled={inquiryMutation.isPending}
                    className="bg-teal-600 px-6 text-white hover:bg-teal-700"
                  >
                    <Send className="h-4 w-4" />
                    {inquiryMutation.isPending ? 'Submitting...' : 'Send Message'}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width Interactive Embedded Map */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-zinc-950">Our Location</h2>
              <p className="text-sm text-zinc-600">
                {contact?.mapAddress || contact?.address || 'Banani, Dhaka, Bangladesh'}
              </p>
            </div>
          </div>
          <div className="h-[360px] w-full overflow-hidden rounded-2xl bg-zinc-100 shadow-sm ring-1 ring-zinc-950/10 sm:h-[420px]">
            <iframe
              title="StudySphere Office Map"
              src={mapSrc}
              className="h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </section>
      </div>
    </div>
  );
}
