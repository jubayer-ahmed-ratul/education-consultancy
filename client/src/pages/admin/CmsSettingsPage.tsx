import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ChevronRight,
  Edit3,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { ImageUploadField } from '../../components/admin/ImageUploadField';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Textarea } from '../../components/ui/textarea';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../lib/api-client';
import { queryKeys } from '../../lib/query-keys';

const PAGE_TABS = [
  {
    key: 'hero-content',
    label: 'Hero Banner',
    description: 'Home landing hero headline, subheading, description, and background slides.',
    group: 'Home Page',
  },
  {
    key: 'hero-stats',
    label: 'Hero Stats',
    description: 'Four animated impact counter cards displayed in the Home hero.',
    group: 'Home Page',
  },
  {
    key: 'about',
    label: 'Homepage About',
    description: 'Home page About StudySphere section, paragraphs, and 3-photo collage.',
    group: 'Home Page',
  },
  {
    key: 'about-page',
    label: 'About Us Page',
    description: 'Company overview, impact counters, Founder message, Management team & core values.',
    group: 'Public Pages',
  },
  {
    key: 'contact-page',
    label: 'Contact & Map',
    description: 'Dhaka office address, phone numbers, WhatsApp, hours & Google Map Embed URL.',
    group: 'Public Pages',
  },
  {
    key: 'success-stories-page',
    label: 'Success Stories Page',
    description: 'Success Stories page hero title, subtitle, CTA banner, and SEO metadata.',
    group: 'Public Pages',
  },
  {
    key: 'gallery/settings',
    label: 'Gallery Header',
    description: 'Photo gallery page heading, description, and call-to-action button.',
    group: 'Public Pages',
  },
] as const;

const SETTINGS_TABS = [
  { key: 'footer', label: 'Footer & Destinations' },
  { key: 'whatsapp', label: 'WhatsApp Advisory' },
] as const;

export type SingletonKey =
  | (typeof PAGE_TABS)[number]['key']
  | (typeof SETTINGS_TABS)[number]['key'];

interface ImpactStat {
  value: string;
  label: string;
}

interface TeamMember {
  name: string;
  designation: string;
  photoUrl?: string | null;
  bio?: string | null;
  linkedinUrl?: string | null;
  email?: string | null;
}

interface CoreValue {
  title: string;
  description: string;
}

export default function CmsSettingsPage({
  mode = 'settings',
  singletonKey,
  hideHeader = false,
}: {
  mode?: 'pages' | 'settings';
  singletonKey?: SingletonKey;
  hideHeader?: boolean;
}) {
  const tabs = mode === 'pages' ? PAGE_TABS : SETTINGS_TABS;
  const { addToast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<SingletonKey>(singletonKey ?? tabs[0].key);
  const [editingPageItem, setEditingPageItem] = useState<boolean>(Boolean(singletonKey));

  useEffect(() => {
    if (singletonKey) {
      setActiveTab(singletonKey);
      setEditingPageItem(true);
      return;
    }
    setActiveTab(mode === 'pages' ? PAGE_TABS[0].key : SETTINGS_TABS[0].key);
    setEditingPageItem(false);
  }, [mode, singletonKey]);
  const [jsonText, setJsonText] = useState('{}');
  const [originalText, setOriginalText] = useState('{}');
  const [formObj, setFormObj] = useState<Record<string, unknown>>({});

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.cms.section(`singleton:${activeTab}`),
    queryFn: () => apiRequest<unknown>(`/admin/content/${activeTab}`),
  });

  useEffect(() => {
    if (data?.data !== undefined) {
      const baseObj =
        activeTab === 'hero-stats' && Array.isArray(data.data)
          ? { stats: data.data }
          : ((data.data ?? {}) as Record<string, unknown>);
      const formatted = JSON.stringify(baseObj, null, 2);
      setJsonText(formatted);
      setOriginalText(formatted);
      setFormObj(baseObj);
    }
  }, [data, activeTab]);

  const isVisualTab = activeTab === 'about-page' || activeTab === 'contact-page';
  const isDirty = isVisualTab
    ? JSON.stringify(formObj) !== JSON.stringify(JSON.parse(originalText || '{}'))
    : jsonText !== originalText;

  const saveMutation = useMutation({
    mutationFn: (payload: unknown) =>
      apiRequest(`/admin/content/${activeTab}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_res, payload) => {
      const formatted = JSON.stringify(payload, null, 2);
      setOriginalText(formatted);
      setJsonText(formatted);
      addToast('success', `Saved ${activeTab} settings.`);
      void queryClient.invalidateQueries({ queryKey: queryKeys.cms.section(`singleton:${activeTab}`) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.cms.publicBundle });
      if (activeTab === 'about-page') {
        void queryClient.invalidateQueries({ queryKey: ['public-about-page'] });
      }
      if (activeTab === 'contact-page') {
        void queryClient.invalidateQueries({ queryKey: ['public-contact-page'] });
      }
    },
    onError: (err) => addToast('error', err instanceof Error ? err.message : 'Save failed.'),
  });

  const revalidateMutation = useMutation({
    mutationFn: () => apiRequest('/revalidate-all', { method: 'POST' }),
    onSuccess: () => {
      addToast('success', 'Global cache purged.');
      void queryClient.invalidateQueries();
    },
  });

  function handleJsonSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      const parsed = JSON.parse(jsonText) as Record<string, unknown>;
      delete parsed.id;
      delete parsed.key;
      delete parsed.singletonKey;
      delete parsed.updatedAt;
      saveMutation.mutate(parsed);
    } catch {
      addToast('error', 'Invalid JSON syntax. Please check your formatting.');
    }
  }

  function handleVisualSubmit(e: FormEvent) {
    e.preventDefault();
    const payload = { ...formObj };
    delete payload.id;
    delete payload.key;
    delete payload.singletonKey;
    delete payload.updatedAt;
    saveMutation.mutate(payload);
  }

  function strField(key: string, fallback = ''): string {
    const v = formObj[key];
    return typeof v === 'string' ? v : v != null ? String(v) : fallback;
  }

  function setField(key: string, value: unknown) {
    setFormObj((prev) => ({ ...prev, [key]: value }));
  }

  function arrField<T>(key: string): T[] {
    const v = formObj[key];
    return Array.isArray(v) ? (v as T[]) : [];
  }

  const mapPreviewUrl =
    strField('mapEmbedUrl').trim() ||
    (formObj.mapLatitude && formObj.mapLongitude
      ? `https://maps.google.com/maps?q=${formObj.mapLatitude},${formObj.mapLongitude}&z=15&output=embed`
      : 'https://maps.google.com/maps?q=23.7937,90.4066&z=15&output=embed');

  return (
    <div className="space-y-5">
      {!hideHeader && (
        <>
          <Helmet>
            <title>{mode === 'pages' ? 'Content Manage' : 'Site Settings'} — StudySphere Admin</title>
          </Helmet>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                <span>{mode === 'pages' ? 'Content Manage' : 'Site Settings'}</span>
                <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
                <span className="text-gray-900">
                  {mode === 'pages'
                    ? editingPageItem
                      ? PAGE_TABS.find((t) => t.key === activeTab)?.label
                      : 'All Page Sections'
                    : 'Global Settings'}
                </span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-950">
                {mode === 'pages' ? 'Content Manage' : 'Global Site Settings'}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              {mode === 'pages' && editingPageItem && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setEditingPageItem(false)}
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to List
                </Button>
              )}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => revalidateMutation.mutate()}
                disabled={revalidateMutation.isPending}
              >
                <RefreshCw className="h-3.5 w-3.5 text-teal-600" />
                {revalidateMutation.isPending ? 'Purging...' : 'Purge All Cache'}
              </Button>
            </div>
          </div>
        </>
      )}

      {mode === 'pages' && !editingPageItem ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PAGE_TABS.map((item) => (
            <Card
              key={item.key}
              className="flex flex-col justify-between transition-all hover:shadow-md hover:ring-teal-600/30"
            >
              <CardHeader className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="success" className="bg-teal-50 text-teal-700 border-teal-200">
                    {item.group}
                  </Badge>
                  <span className="font-mono text-[11px] text-gray-400">/{item.key}</span>
                </div>
                <CardTitle className="text-base">{item.label}</CardTitle>
                <CardDescription className="text-xs leading-relaxed">
                  {item.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <Button
                  type="button"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    setActiveTab(item.key);
                    setEditingPageItem(true);
                  }}
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit / Manage
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as SingletonKey)}>
          {mode === 'settings' && (
            <TabsList>
              {tabs.map((tab) => (
                <TabsTrigger key={tab.key} value={tab.key}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          )}

        <TabsContent value={activeTab}>
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="capitalize">{activeTab.replace(/[-/]/g, ' ')}</CardTitle>
                <CardDescription>
                  Endpoint: <code>PUT /api/admin/content/{activeTab}</code>
                </CardDescription>
              </div>
              {isDirty && <Badge variant="amber">Unsaved Changes</Badge>}
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-sm text-gray-500">Loading configuration...</div>
              ) : activeTab === 'contact-page' ? (
                <form onSubmit={handleVisualSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">Header Title</label>
                      <Input
                        value={strField('headerTitle')}
                        onChange={(e) => setField('headerTitle', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">CTA Heading</label>
                      <Input
                        value={strField('ctaHeading')}
                        onChange={(e) => setField('ctaHeading', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700">Header Subtitle</label>
                    <Input
                      value={strField('headerSubtitle')}
                      onChange={(e) => setField('headerSubtitle', e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">Office Address</label>
                      <Input
                        value={strField('address')}
                        onChange={(e) => setField('address', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">Office Hours</label>
                      <Input
                        value={strField('officeHours')}
                        onChange={(e) => setField('officeHours', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">
                        Phones (comma-separated)
                      </label>
                      <Input
                        value={arrField<string>('phones').join(', ')}
                        onChange={(e) =>
                          setField(
                            'phones',
                            e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          )
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">WhatsApp Number</label>
                      <Input
                        value={strField('whatsappNumber')}
                        onChange={(e) => setField('whatsappNumber', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">
                        Emails (comma-separated)
                      </label>
                      <Input
                        value={arrField<string>('emails').join(', ')}
                        onChange={(e) =>
                          setField(
                            'emails',
                            e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          )
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">Map Label / Address</label>
                      <Input
                        value={strField('mapAddress')}
                        onChange={(e) => setField('mapAddress', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2 rounded-xl border border-gray-200 bg-gray-50 p-4">
                    <label className="text-xs font-semibold text-gray-800">
                      Google Map Embed URL (iframe src)
                    </label>
                    <Input
                      type="url"
                      placeholder="https://www.google.com/maps/embed?pb=..."
                      value={strField('mapEmbedUrl')}
                      onChange={(e) => setField('mapEmbedUrl', e.target.value || null)}
                    />
                    <div className="h-56 w-full overflow-hidden rounded-xl border border-gray-200 bg-white">
                      <iframe
                        title="Map Preview"
                        src={mapPreviewUrl}
                        className="h-full w-full border-0"
                        loading="lazy"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button type="submit" disabled={saveMutation.isPending}>
                      <Save className="h-3.5 w-3.5" />
                      {saveMutation.isPending ? 'Saving...' : 'Save Contact & Map'}
                    </Button>
                  </div>
                </form>
              ) : activeTab === 'about-page' ? (
                <form onSubmit={handleVisualSubmit} className="space-y-8">
                  {/* Company Overview */}
                  <div className="space-y-4 rounded-xl border border-gray-200 p-4">
                    <h3 className="text-sm font-bold text-gray-950">1. Company Overview</h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Input
                        placeholder="Hero Title"
                        value={strField('whoWeAreTitle')}
                        onChange={(e) => setField('whoWeAreTitle', e.target.value)}
                      />
                      <Input
                        placeholder="Establishment Year"
                        value={strField('establishmentYear')}
                        onChange={(e) => setField('establishmentYear', e.target.value)}
                      />
                    </div>
                    <Textarea
                      rows={2}
                      placeholder="Hero Subtitle"
                      value={strField('whoWeAreBody')}
                      onChange={(e) => setField('whoWeAreBody', e.target.value)}
                    />
                    <Textarea
                      rows={4}
                      placeholder="Company Overview Rich Text"
                      value={strField('companyOverview')}
                      onChange={(e) => setField('companyOverview', e.target.value)}
                    />
                    <ImageUploadField
                      label="Overview Image"
                      value={strField('overviewImageUrl')}
                      onChange={(u) => setField('overviewImageUrl', u)}
                      purpose="cms-about"
                    />

                    {/* Impact Stats */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-gray-700">Impact Counters</span>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            setField('impactStats', [
                              ...arrField<ImpactStat>('impactStats'),
                              { value: '', label: '' },
                            ])
                          }
                        >
                          <Plus className="h-3.5 w-3.5" /> Add Counter
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {arrField<ImpactStat>('impactStats').map((st, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <Input
                              placeholder="Value (e.g. 4,500+)"
                              value={st.value}
                              onChange={(e) => {
                                const next = [...arrField<ImpactStat>('impactStats')];
                                next[idx] = { ...st, value: e.target.value };
                                setField('impactStats', next);
                              }}
                            />
                            <Input
                              placeholder="Label"
                              value={st.label}
                              onChange={(e) => {
                                const next = [...arrField<ImpactStat>('impactStats')];
                                next[idx] = { ...st, label: e.target.value };
                                setField('impactStats', next);
                              }}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                const next = arrField<ImpactStat>('impactStats').filter(
                                  (_, i) => i !== idx,
                                );
                                setField('impactStats', next);
                              }}
                            >
                              <Trash2 className="h-4 w-4 text-rose-600" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Message from Founder */}
                  <div className="space-y-4 rounded-xl border border-gray-200 p-4">
                    <h3 className="text-sm font-bold text-gray-950">2. Message from Founder</h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Input
                        placeholder="Founder Name"
                        value={strField('chairmanName')}
                        onChange={(e) => setField('chairmanName', e.target.value)}
                      />
                      <Input
                        placeholder="Founder Designation"
                        value={strField('chairmanTitle')}
                        onChange={(e) => setField('chairmanTitle', e.target.value)}
                      />
                    </div>
                    <ImageUploadField
                      label="Founder Portrait"
                      value={strField('chairmanPortraitUrl')}
                      onChange={(u) => setField('chairmanPortraitUrl', u)}
                      purpose="cms-chairman"
                    />
                    <Textarea
                      rows={4}
                      placeholder="Founder Message"
                      value={strField('chairmanMessage')}
                      onChange={(e) => setField('chairmanMessage', e.target.value)}
                    />
                  </div>

                  {/* Management Team */}
                  <div className="space-y-4 rounded-xl border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-gray-950">3. Management Team</h3>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          setField('teamMembers', [
                            ...arrField<TeamMember>('teamMembers'),
                            { name: '', designation: '', photoUrl: '', bio: '' },
                          ])
                        }
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Member
                      </Button>
                    </div>
                    <div className="space-y-4">
                      {arrField<TeamMember>('teamMembers').map((m, idx) => (
                        <div key={idx} className="space-y-3 rounded-xl bg-gray-50 p-4 ring-1 ring-gray-200">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-gray-600">
                              Member #{idx + 1}
                            </span>
                            <div className="flex items-center gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={idx === 0}
                                onClick={() => {
                                  const next = [...arrField<TeamMember>('teamMembers')];
                                  [next[idx - 1], next[idx]] = [next[idx]!, next[idx - 1]!];
                                  setField('teamMembers', next);
                                }}
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={idx === arrField<TeamMember>('teamMembers').length - 1}
                                onClick={() => {
                                  const next = [...arrField<TeamMember>('teamMembers')];
                                  [next[idx], next[idx + 1]] = [next[idx + 1]!, next[idx]!];
                                  setField('teamMembers', next);
                                }}
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  setField(
                                    'teamMembers',
                                    arrField<TeamMember>('teamMembers').filter((_, i) => i !== idx),
                                  )
                                }
                              >
                                <Trash2 className="h-4 w-4 text-rose-600" />
                              </Button>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <Input
                              placeholder="Full Name"
                              value={m.name}
                              onChange={(e) => {
                                const next = [...arrField<TeamMember>('teamMembers')];
                                next[idx] = { ...m, name: e.target.value };
                                setField('teamMembers', next);
                              }}
                            />
                            <Input
                              placeholder="Role / Designation"
                              value={m.designation}
                              onChange={(e) => {
                                const next = [...arrField<TeamMember>('teamMembers')];
                                next[idx] = { ...m, designation: e.target.value };
                                setField('teamMembers', next);
                              }}
                            />
                            <Input
                              placeholder="LinkedIn URL (optional)"
                              value={m.linkedinUrl || ''}
                              onChange={(e) => {
                                const next = [...arrField<TeamMember>('teamMembers')];
                                next[idx] = { ...m, linkedinUrl: e.target.value || null };
                                setField('teamMembers', next);
                              }}
                            />
                            <Input
                              placeholder="Email (optional)"
                              value={m.email || ''}
                              onChange={(e) => {
                                const next = [...arrField<TeamMember>('teamMembers')];
                                next[idx] = { ...m, email: e.target.value || null };
                                setField('teamMembers', next);
                              }}
                            />
                          </div>
                          <ImageUploadField
                            label="Portrait Photo"
                            value={m.photoUrl || ''}
                            onChange={(u) => {
                              const next = [...arrField<TeamMember>('teamMembers')];
                              next[idx] = { ...m, photoUrl: u };
                              setField('teamMembers', next);
                            }}
                            purpose="cms-team"
                          />
                          <Textarea
                            rows={2}
                            placeholder="Short bio / expertise"
                            value={m.bio || ''}
                            onChange={(e) => {
                              const next = [...arrField<TeamMember>('teamMembers')];
                              next[idx] = { ...m, bio: e.target.value };
                              setField('teamMembers', next);
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Core Values */}
                  <div className="space-y-4 rounded-xl border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-gray-950">4. Core Values &amp; Mission</h3>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          setField('whyChooseUs', [
                            ...arrField<CoreValue>('whyChooseUs'),
                            { title: '', description: '' },
                          ])
                        }
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Value
                      </Button>
                    </div>
                    <div className="space-y-3">
                      {arrField<CoreValue>('whyChooseUs').map((val, idx) => (
                        <div key={idx} className="flex flex-col gap-2 rounded-xl bg-gray-50 p-3 sm:flex-row sm:items-start">
                          <div className="flex-1 space-y-2">
                            <Input
                              placeholder="Value Title"
                              value={val.title}
                              onChange={(e) => {
                                const next = [...arrField<CoreValue>('whyChooseUs')];
                                next[idx] = { ...val, title: e.target.value };
                                setField('whyChooseUs', next);
                              }}
                            />
                            <Textarea
                              rows={2}
                              placeholder="Description"
                              value={val.description}
                              onChange={(e) => {
                                const next = [...arrField<CoreValue>('whyChooseUs')];
                                next[idx] = { ...val, description: e.target.value };
                                setField('whyChooseUs', next);
                              }}
                            />
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setField(
                                'whyChooseUs',
                                arrField<CoreValue>('whyChooseUs').filter((_, i) => i !== idx),
                              )
                            }
                          >
                            <Trash2 className="h-4 w-4 text-rose-600" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button type="submit" disabled={saveMutation.isPending}>
                      <Save className="h-3.5 w-3.5" />
                      {saveMutation.isPending ? 'Saving...' : 'Save About Page'}
                    </Button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleJsonSubmit} className="space-y-4">
                  <Textarea
                    rows={18}
                    value={jsonText}
                    onChange={(e) => setJsonText(e.target.value)}
                    className="bg-gray-50 font-mono text-xs"
                  />
                  <div className="flex justify-end gap-2">
                    {isDirty && (
                      <Button type="button" variant="secondary" onClick={() => setJsonText(originalText)}>
                        Discard
                      </Button>
                    )}
                    <Button type="submit" disabled={saveMutation.isPending}>
                      <Save className="h-3.5 w-3.5" />
                      {saveMutation.isPending ? 'Saving...' : 'Save changes'}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      )}
    </div>
  );
}
