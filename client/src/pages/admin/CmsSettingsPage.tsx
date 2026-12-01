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
  const [originalObj, setOriginalObj] = useState<Record<string, unknown>>({});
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
      setOriginalObj(baseObj);
      setFormObj(baseObj);
    }
  }, [data, activeTab]);

  const isDirty = JSON.stringify(formObj) !== JSON.stringify(originalObj);

  const saveMutation = useMutation({
    mutationFn: (payload: unknown) =>
      apiRequest(`/admin/content/${activeTab}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_res, payload) => {
      const savedObj = (payload ?? {}) as Record<string, unknown>;
      setOriginalObj(savedObj);
      setFormObj(savedObj);
      addToast('success', 'Saved successfully.');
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

  function handleVisualSubmit(e: FormEvent) {
    e.preventDefault();
    const payload = { ...formObj };
    delete payload.id;
    delete payload.key;
    delete payload.singletonKey;
    delete payload.updatedAt;
    if (activeTab === 'hero-stats' && Array.isArray(payload.stats)) {
      payload.stats = (payload.stats as Array<Record<string, unknown>>).map((s, idx) => ({
        order: idx + 1,
        label: String(s.label ?? ''),
        value: String(s.value ?? ''),
        suffix: s.suffix ? String(s.suffix) : null,
      }));
    }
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
              ) : activeTab === 'hero-content' ? (
                <form onSubmit={handleVisualSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">Main Headline *</label>
                      <Input
                        required
                        placeholder="Your Gateway to Global Education"
                        value={strField('heading')}
                        onChange={(e) => setField('heading', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">Eyebrow / Subheading</label>
                      <Input
                        placeholder="Trusted Admissions & Visa Advisory"
                        value={strField('subheading')}
                        onChange={(e) => setField('subheading', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700">Hero Description</label>
                    <Textarea
                      rows={3}
                      placeholder="Short introduction below the main headline..."
                      value={strField('description')}
                      onChange={(e) => setField('description', e.target.value)}
                    />
                  </div>

                  <div className="space-y-4 rounded-xl border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-gray-950">Hero Background Slides</h3>
                        <p className="text-xs text-gray-500">Up to 5 featured banner images</p>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={arrField<Record<string, string>>('slides').length >= 5}
                        onClick={() =>
                          setField('slides', [
                            ...arrField<Record<string, string>>('slides'),
                            { imageUrl: '', title: '', subtitle: '' },
                          ])
                        }
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Slide
                      </Button>
                    </div>

                    <div className="space-y-4">
                      {arrField<{ imageUrl: string; title?: string; subtitle?: string }>('slides').map(
                        (slide, idx) => (
                          <div key={idx} className="space-y-3 rounded-xl bg-gray-50 p-4 ring-1 ring-gray-200">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-gray-600">Slide #{idx + 1}</span>
                              <div className="flex items-center gap-1">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  disabled={idx === 0}
                                  onClick={() => {
                                    const next = [...arrField<Record<string, string>>('slides')];
                                    [next[idx - 1], next[idx]] = [next[idx]!, next[idx - 1]!];
                                    setField('slides', next);
                                  }}
                                >
                                  <ArrowUp className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  disabled={idx === arrField('slides').length - 1}
                                  onClick={() => {
                                    const next = [...arrField<Record<string, string>>('slides')];
                                    [next[idx], next[idx + 1]] = [next[idx + 1]!, next[idx]!];
                                    setField('slides', next);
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
                                      'slides',
                                      arrField('slides').filter((_, i) => i !== idx),
                                    )
                                  }
                                >
                                  <Trash2 className="h-4 w-4 text-rose-600" />
                                </Button>
                              </div>
                            </div>

                            <ImageUploadField
                              label="Slide Image"
                              value={slide.imageUrl || ''}
                              onChange={(u) => {
                                const next = [...arrField<Record<string, string>>('slides')];
                                next[idx] = { ...slide, imageUrl: u };
                                setField('slides', next);
                              }}
                              purpose="cms-hero"
                            />
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <Input
                                placeholder="Slide Title (optional)"
                                value={slide.title || ''}
                                onChange={(e) => {
                                  const next = [...arrField<Record<string, string>>('slides')];
                                  next[idx] = { ...slide, title: e.target.value };
                                  setField('slides', next);
                                }}
                              />
                              <Input
                                placeholder="Slide Subtitle (optional)"
                                value={slide.subtitle || ''}
                                onChange={(e) => {
                                  const next = [...arrField<Record<string, string>>('slides')];
                                  next[idx] = { ...slide, subtitle: e.target.value };
                                  setField('slides', next);
                                }}
                              />
                            </div>
                          </div>
                        ),
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button type="submit" disabled={saveMutation.isPending}>
                      <Save className="h-3.5 w-3.5" />
                      {saveMutation.isPending ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </form>
              ) : activeTab === 'hero-stats' ? (
                <form onSubmit={handleVisualSubmit} className="space-y-5">
                  <p className="text-xs text-gray-600">
                    Manage the 4 animated impact counters displayed in the Home hero section.
                  </p>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {arrField<{ order?: number; value: string; suffix?: string | null; label: string }>(
                      'stats',
                    ).map((st, idx) => (
                      <div key={idx} className="space-y-3 rounded-xl bg-gray-50 p-4 ring-1 ring-gray-200">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-gray-600">Counter #{idx + 1}</span>
                          <div className="flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={idx === 0}
                              onClick={() => {
                                const next = [...arrField<Record<string, unknown>>('stats')];
                                [next[idx - 1], next[idx]] = [next[idx]!, next[idx - 1]!];
                                setField('stats', next);
                              }}
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={idx === arrField('stats').length - 1}
                              onClick={() => {
                                const next = [...arrField<Record<string, unknown>>('stats')];
                                [next[idx], next[idx + 1]] = [next[idx + 1]!, next[idx]!];
                                setField('stats', next);
                              }}
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-gray-700">Value *</label>
                            <Input
                              required
                              placeholder="98"
                              value={st.value || ''}
                              onChange={(e) => {
                                const next = [...arrField<Record<string, unknown>>('stats')];
                                next[idx] = { ...st, value: e.target.value };
                                setField('stats', next);
                              }}
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-gray-700">Suffix</label>
                            <Input
                              placeholder="+ or %"
                              value={st.suffix || ''}
                              onChange={(e) => {
                                const next = [...arrField<Record<string, unknown>>('stats')];
                                next[idx] = { ...st, suffix: e.target.value || null };
                                setField('stats', next);
                              }}
                            />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[11px] font-semibold text-gray-700">Label *</label>
                          <Input
                            required
                            placeholder="Visa Success Rate"
                            value={st.label || ''}
                            onChange={(e) => {
                              const next = [...arrField<Record<string, unknown>>('stats')];
                              next[idx] = { ...st, label: e.target.value };
                              setField('stats', next);
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="submit" disabled={saveMutation.isPending}>
                      <Save className="h-3.5 w-3.5" />
                      {saveMutation.isPending ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </form>
              ) : activeTab === 'about' ? (
                <form onSubmit={handleVisualSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">Section Heading *</label>
                      <Input
                        required
                        value={strField('heading')}
                        onChange={(e) => setField('heading', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">Highlight Title</label>
                      <Input
                        value={strField('highlightTitle')}
                        onChange={(e) => setField('highlightTitle', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">Experience Badge</label>
                      <Input
                        value={strField('yearsBadgeText')}
                        onChange={(e) => setField('yearsBadgeText', e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700">Button Text</label>
                        <Input
                          value={strField('buttonText')}
                          onChange={(e) => setField('buttonText', e.target.value)}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-700">Button Link</label>
                        <Input
                          value={strField('buttonLink')}
                          onChange={(e) => setField('buttonLink', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-xl border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-gray-950">Body Paragraphs</h3>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          setField('bodyParagraphs', [...arrField<string>('bodyParagraphs'), ''])
                        }
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Paragraph
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {arrField<string>('bodyParagraphs').map((para, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <Textarea
                            rows={2}
                            value={para}
                            onChange={(e) => {
                              const next = [...arrField<string>('bodyParagraphs')];
                              next[idx] = e.target.value;
                              setField('bodyParagraphs', next);
                            }}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setField(
                                'bodyParagraphs',
                                arrField<string>('bodyParagraphs').filter((_, i) => i !== idx),
                              )
                            }
                          >
                            <Trash2 className="h-4 w-4 text-rose-600" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <ImageUploadField
                      label="Main Collage Image"
                      value={strField('mainImageUrl')}
                      onChange={(u) => setField('mainImageUrl', u)}
                      purpose="cms-about"
                    />
                    <ImageUploadField
                      label="Top Right Image"
                      value={strField('topRightImageUrl')}
                      onChange={(u) => setField('topRightImageUrl', u)}
                      purpose="cms-about"
                    />
                    <ImageUploadField
                      label="Bottom Right Image"
                      value={strField('bottomRightImageUrl')}
                      onChange={(u) => setField('bottomRightImageUrl', u)}
                      purpose="cms-about"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button type="submit" disabled={saveMutation.isPending}>
                      <Save className="h-3.5 w-3.5" />
                      {saveMutation.isPending ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </form>
              ) : activeTab === 'footer' ? (
                <form onSubmit={handleVisualSubmit} className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700">
                      Featured Country Slugs (up to 6, comma-separated)
                    </label>
                    <Input
                      placeholder="united-kingdom, canada, australia, united-states, germany"
                      value={arrField<string>('featuredCountrySlugs').join(', ')}
                      onChange={(e) =>
                        setField(
                          'featuredCountrySlugs',
                          e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean)
                            .slice(0, 6),
                        )
                      }
                    />
                  </div>

                  <div className="space-y-3 rounded-xl border border-gray-200 p-4">
                    <h3 className="text-sm font-bold text-gray-950">Social Media Links</h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {(['facebook', 'instagram', 'linkedin', 'youtube'] as const).map((net) => {
                        const links = (formObj.socialLinks ?? {}) as Record<string, string>;
                        return (
                          <div key={net} className="space-y-1">
                            <label className="text-xs font-semibold capitalize text-gray-700">
                              {net} URL
                            </label>
                            <Input
                              type="url"
                              placeholder={`https://${net}.com/studysphere`}
                              value={links[net] || ''}
                              onChange={(e) =>
                                setField('socialLinks', {
                                  ...links,
                                  [net]: e.target.value,
                                })
                              }
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button type="submit" disabled={saveMutation.isPending}>
                      <Save className="h-3.5 w-3.5" />
                      {saveMutation.isPending ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </form>
              ) : activeTab === 'whatsapp' ? (
                <form onSubmit={handleVisualSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">
                        WhatsApp Phone Number *
                      </label>
                      <Input
                        required
                        placeholder="+8801711000123"
                        value={strField('phoneNumber')}
                        onChange={(e) => setField('phoneNumber', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">
                        Default Pre-filled Message
                      </label>
                      <Input
                        placeholder="Hello StudySphere, I would like study abroad guidance."
                        value={strField('defaultMessage')}
                        onChange={(e) => setField('defaultMessage', e.target.value)}
                      />
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-gray-50 p-4 text-sm font-medium ring-1 ring-gray-200">
                    <input
                      type="checkbox"
                      checked={Boolean(formObj.isEnabled)}
                      onChange={(e) => setField('isEnabled', e.target.checked)}
                      className="h-4 w-4 accent-teal-600"
                    />
                    Enable Floating WhatsApp Icon Button on Public Site
                  </label>

                  <div className="flex justify-end gap-2">
                    <Button type="submit" disabled={saveMutation.isPending}>
                      <Save className="h-3.5 w-3.5" />
                      {saveMutation.isPending ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </form>
              ) : activeTab === 'success-stories-page' ? (
                <form onSubmit={handleVisualSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">Hero Heading *</label>
                      <Input
                        required
                        value={strField('heroHeading')}
                        onChange={(e) => setField('heroHeading', e.target.value)}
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
                    <label className="text-xs font-semibold text-gray-700">Hero Subtitle</label>
                    <Textarea
                      rows={2}
                      value={strField('heroSubtitle')}
                      onChange={(e) => setField('heroSubtitle', e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">CTA Button Text</label>
                      <Input
                        value={strField('ctaButtonText')}
                        onChange={(e) => setField('ctaButtonText', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">CTA Button Link</label>
                      <Input
                        value={strField('ctaButtonLink')}
                        onChange={(e) => setField('ctaButtonLink', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">SEO Title</label>
                      <Input
                        value={strField('seoTitle')}
                        onChange={(e) => setField('seoTitle', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">SEO Description</label>
                      <Input
                        value={strField('seoDescription')}
                        onChange={(e) => setField('seoDescription', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="submit" disabled={saveMutation.isPending}>
                      <Save className="h-3.5 w-3.5" />
                      {saveMutation.isPending ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleVisualSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">Gallery Heading *</label>
                      <Input
                        required
                        value={strField('heading')}
                        onChange={(e) => setField('heading', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-700">CTA Button Text</label>
                      <Input
                        value={strField('ctaText')}
                        onChange={(e) => setField('ctaText', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700">Gallery Description</label>
                    <Textarea
                      rows={3}
                      value={strField('description')}
                      onChange={(e) => setField('description', e.target.value)}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="submit" disabled={saveMutation.isPending}>
                      <Save className="h-3.5 w-3.5" />
                      {saveMutation.isPending ? 'Saving...' : 'Save Changes'}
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
