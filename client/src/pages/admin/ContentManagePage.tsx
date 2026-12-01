import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  ChevronRight,
  Compass,
  Globe2,
  Home,
  PhoneCall,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

export interface SitePageDefinition {
  key: string;
  name: string;
  route: string;
  summary: string;
  sections: string[];
  icon: typeof Home;
}

export const SITE_PAGES: SitePageDefinition[] = [
  {
    key: 'home',
    name: 'Home / Landing Page',
    route: '/',
    summary:
      'Manage hero headlines, animated impact counters, homepage About collage, sister concerns, gallery & footer.',
    sections: ['Hero Banner', 'Hero Stats', 'About Section', 'Sister Concerns', 'Gallery', 'Footer'],
    icon: Home,
  },
  {
    key: 'destinations',
    name: 'Destinations (Countries)',
    route: '/countries',
    summary:
      'Add, edit, publish, and organize study destinations, cover images, tuition info, and visa requirements.',
    sections: ['Country Records CRUD', 'Cover Images', 'Tuition & Visa Guides'],
    icon: Globe2,
  },
  {
    key: 'universities',
    name: 'Universities',
    route: '/universities',
    summary:
      'Manage partner universities, logos, campus photos, programs, tuition ranges, and admission criteria.',
    sections: ['Partner Universities CRUD', 'Programs & Tuition', 'Logos & Deadlines'],
    icon: Building2,
  },
  {
    key: 'events',
    name: 'Educational Events & Expos',
    route: '/events',
    summary:
      'Publish admission expos, webinars, seminar schedules, banners, venues, and registration links.',
    sections: ['Events CRUD', 'Event Banners', 'Dates & Venues'],
    icon: Calendar,
  },
  {
    key: 'blogs',
    name: 'Blogs & Guides',
    route: '/blogs',
    summary:
      'Write and publish study-abroad guides, visa checklists, SOP tips, and cover images.',
    sections: ['Blog Posts CRUD', 'Cover Images', 'Categories & SEO'],
    icon: BookOpen,
  },
  {
    key: 'success-stories',
    name: 'Success Stories',
    route: '/success-stories',
    summary:
      'Manage verified student visa approvals, portraits, testimonials, display order, and page header.',
    sections: ['Student Stories CRUD', 'Reorder Stories', 'Page Header & CTA'],
    icon: Award,
  },
  {
    key: 'about',
    name: 'About Us',
    route: '/about',
    summary:
      'Edit Company Overview, impact counters, Founder Message & portrait, Management Team CRUD, and Core Values.',
    sections: ['Company Overview', 'Founder Message', 'Management Team CRUD', 'Core Values'],
    icon: Compass,
  },
  {
    key: 'contact',
    name: 'Contact & Consultation',
    route: '/contact',
    summary:
      'Update Dhaka office address, phone numbers, WhatsApp, emails, office hours, and embedded Google Map URL.',
    sections: ['Office Info & Hours', 'Embedded Google Map URL', 'Consultation CTA'],
    icon: PhoneCall,
  },
];

export default function ContentManagePage() {
  return (
    <div className="space-y-6">
      <Helmet>
        <title>Content Manage — StudySphere Admin</title>
      </Helmet>

      <div className="space-y-1">
        <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
          <span>Admin</span>
          <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
          <span className="text-gray-900">Content Manage</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-950">Content Manage</h1>
        <p className="text-sm text-zinc-600">
          Select a website page below to edit its sections, images, and records.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SITE_PAGES.map((page) => {
          const Icon = page.icon;
          return (
            <Link
              key={page.key}
              to={`/admin/content/${page.key}`}
              className="group flex items-center gap-4 rounded-2xl bg-white p-6 ring-1 ring-zinc-950/10 transition-all hover:shadow-md hover:ring-teal-600/40"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 transition-colors group-hover:bg-teal-600 group-hover:text-white">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="font-display text-lg font-bold text-zinc-950 group-hover:text-teal-700">
                {page.name}
              </h2>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
