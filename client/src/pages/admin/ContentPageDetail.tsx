import { useState } from 'react';
import { ArrowLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Button } from '../../components/ui/button';
import CmsCollectionsPage from './CmsCollectionsPage';
import CmsSettingsPage from './CmsSettingsPage';
import { SITE_PAGES } from './ContentManagePage';
import CountriesPage from './CountriesPage';
import UniversitiesPage from './UniversitiesPage';

const HOME_TABS = [
  { key: 'hero-content', label: 'Hero Banner' },
  { key: 'hero-stats', label: 'Hero Stats' },
  { key: 'about', label: 'Homepage About' },
  { key: 'sister-concerns', label: 'Sister Concerns' },
  { key: 'gallery', label: 'Gallery Items' },
  { key: 'gallery/settings', label: 'Gallery Header' },
  { key: 'footer', label: 'Footer & Destinations' },
] as const;

type HomeTabKey = (typeof HOME_TABS)[number]['key'];

export default function ContentPageDetail() {
  const { pageKey = '' } = useParams();
  const page = SITE_PAGES.find((p) => p.key === pageKey);
  const [homeTab, setHomeTab] = useState<HomeTabKey>('hero-content');
  const [storiesTab, setStoriesTab] = useState<'list' | 'header'>('list');

  if (!page) {
    return <Navigate to="/admin/content" replace />;
  }

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{page.name} — Content Manage | StudySphere Admin</title>
      </Helmet>

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/80 pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
            <Link to="/admin/content" className="hover:text-teal-700">
              Content Manage
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
            <span className="text-gray-900">{page.name}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950">{page.name}</h1>
          <p className="text-sm text-zinc-600">{page.summary}</p>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href={page.route}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 ring-1 ring-zinc-950/10 transition-colors hover:bg-zinc-50 hover:text-zinc-950"
          >
            View Live Page <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <Link to="/admin/content">
            <Button variant="secondary" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to All Pages
            </Button>
          </Link>
        </div>
      </div>

      {page.key === 'home' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {HOME_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setHomeTab(t.key)}
                className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                  homeTab === t.key
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-white text-zinc-700 ring-1 ring-zinc-950/10 hover:bg-zinc-50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {homeTab === 'sister-concerns' ? (
            <CmsCollectionsPage kind="sister-concerns" />
          ) : homeTab === 'gallery' ? (
            <CmsCollectionsPage kind="gallery" />
          ) : (
            <CmsSettingsPage singletonKey={homeTab} hideHeader />
          )}
        </div>
      )}

      {page.key === 'destinations' && <CountriesPage />}

      {page.key === 'universities' && <UniversitiesPage />}

      {page.key === 'events' && <CmsCollectionsPage kind="events" />}

      {page.key === 'blogs' && <CmsCollectionsPage kind="blogs" />}

      {page.key === 'success-stories' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setStoriesTab('list')}
              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                storiesTab === 'list'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-white text-zinc-700 ring-1 ring-zinc-950/10 hover:bg-zinc-50'
              }`}
            >
              Student Stories CRUD
            </button>
            <button
              type="button"
              onClick={() => setStoriesTab('header')}
              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                storiesTab === 'header'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-white text-zinc-700 ring-1 ring-zinc-950/10 hover:bg-zinc-50'
              }`}
            >
              Stories Page Header &amp; SEO
            </button>
          </div>

          {storiesTab === 'list' ? (
            <CmsCollectionsPage kind="success-stories" />
          ) : (
            <CmsSettingsPage singletonKey="success-stories-page" hideHeader />
          )}
        </div>
      )}

      {page.key === 'about' && <CmsSettingsPage singletonKey="about-page" hideHeader />}

      {page.key === 'contact' && <CmsSettingsPage singletonKey="contact-page" hideHeader />}
    </div>
  );
}
