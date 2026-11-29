import 'dotenv/config';
import path from 'node:path';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const prisma = new PrismaClient();

const LEGACY_BRAND_REGEX = new RegExp(['Zero', 'Compile'].join('[\\s_-]?'), 'gi');

function replaceBrandText(input: string): string {
  return input.replace(LEGACY_BRAND_REGEX, (match) =>
    match === match.toLowerCase() ? 'studysphere' : 'StudySphere',
  );
}

function replaceDeep<T>(val: T): { changed: boolean; next: T } {
  if (typeof val === 'string') {
    const next = replaceBrandText(val);
    return { changed: next !== val, next: next as T };
  }
  if (Array.isArray(val)) {
    let changed = false;
    const next = val.map((item) => {
      const res = replaceDeep(item);
      if (res.changed) changed = true;
      return res.next;
    });
    return { changed, next: next as T };
  }
  if (val && typeof val === 'object') {
    let changed = false;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val)) {
      const res = replaceDeep(v);
      if (res.changed) changed = true;
      out[k] = res.next;
    }
    return { changed, next: out as T };
  }
  return { changed: false, next: val };
}

async function cleanCollection(
  label: string,
  findAll: () => Promise<Array<Record<string, unknown>>>,
  updateOne: (id: string, data: Record<string, unknown>) => Promise<unknown>,
  fields: string[],
  report: Array<{ model: string; id: string; fields: string[] }>,
) {
  const rows = await findAll();
  for (const row of rows) {
    const id = String(row.id);
    const patch: Record<string, unknown> = {};
    const changedFields: string[] = [];
    for (const f of fields) {
      if (f in row && row[f] != null) {
        const res = replaceDeep(row[f]);
        if (res.changed) {
          patch[f] = res.next;
          changedFields.push(f);
        }
      }
    }
    if (changedFields.length > 0) {
      await updateOne(id, patch);
      report.push({ model: label, id, fields: changedFields });
    }
  }
}

async function main() {
  const report: Array<{ model: string; id: string; fields: string[] }> = [];

  await cleanCollection(
    'HeroContent',
    () => prisma.heroContent.findMany(),
    (id, data) => prisma.heroContent.update({ where: { id }, data }),
    ['heading', 'subheading', 'description', 'slides'],
    report,
  );

  await cleanCollection(
    'SiteContent',
    () => prisma.siteContent.findMany(),
    (id, data) => prisma.siteContent.update({ where: { id }, data }),
    ['heading', 'highlightTitle', 'bodyParagraphs', 'yearsBadgeText'],
    report,
  );

  await cleanCollection(
    'AboutPage',
    () => prisma.aboutPage.findMany(),
    (id, data) => prisma.aboutPage.update({ where: { id }, data }),
    [
      'whoWeAreTitle',
      'whoWeAreBody',
      'establishmentStory',
      'milestones',
      'companyOverview',
      'chairmanName',
      'chairmanTitle',
      'chairmanMessage',
      'chairmanSignature',
      'teamMembers',
      'whyChooseUs',
      'ctaHeading',
      'seoTitle',
      'seoDescription',
    ],
    report,
  );

  await cleanCollection(
    'ContactPage',
    () => prisma.contactPage.findMany(),
    (id, data) => prisma.contactPage.update({ where: { id }, data }),
    [
      'headerTitle',
      'headerSubtitle',
      'address',
      'emails',
      'socialLinks',
      'mapAddress',
      'ctaHeading',
      'seoTitle',
      'seoDescription',
    ],
    report,
  );

  await cleanCollection(
    'WhatsAppSetting',
    () => prisma.whatsAppSetting.findMany(),
    (id, data) => prisma.whatsAppSetting.update({ where: { id }, data }),
    ['defaultMessage'],
    report,
  );

  await cleanCollection(
    'SuccessStoriesPageSetting',
    () => prisma.successStoriesPageSetting.findMany(),
    (id, data) => prisma.successStoriesPageSetting.update({ where: { id }, data }),
    ['heroHeading', 'heroSubtitle', 'ctaHeading', 'seoTitle', 'seoDescription'],
    report,
  );

  await cleanCollection(
    'GallerySetting',
    () => prisma.gallerySetting.findMany(),
    (id, data) => prisma.gallerySetting.update({ where: { id }, data }),
    ['heading', 'description'],
    report,
  );

  await cleanCollection(
    'Blog',
    () => prisma.blog.findMany(),
    (id, data) => prisma.blog.update({ where: { id }, data }),
    ['title', 'excerpt', 'content', 'author', 'seoTitle', 'seoDescription'],
    report,
  );

  await cleanCollection(
    'Event',
    () => prisma.event.findMany(),
    (id, data) => prisma.event.update({ where: { id }, data }),
    ['title', 'shortDescription', 'fullDescription', 'venue', 'seoTitle', 'seoDescription'],
    report,
  );

  await cleanCollection(
    'SuccessStory',
    () => prisma.successStory.findMany(),
    (id, data) => prisma.successStory.update({ where: { id }, data }),
    ['title', 'testimonial', 'achievement'],
    report,
  );

  await cleanCollection(
    'GalleryItem',
    () => prisma.galleryItem.findMany(),
    (id, data) => prisma.galleryItem.update({ where: { id }, data }),
    ['title', 'description'],
    report,
  );

  await cleanCollection(
    'SisterConcern',
    () => prisma.sisterConcern.findMany(),
    (id, data) => prisma.sisterConcern.update({ where: { id }, data }),
    ['name', 'description', 'websiteUrl'],
    report,
  );

  await cleanCollection(
    'Country',
    () => prisma.country.findMany(),
    (id, data) => prisma.country.update({ where: { id }, data }),
    ['name', 'description', 'educationSystem', 'admissionRequirements', 'tuitionAndLivingCosts', 'visaRequirements', 'scholarshipInfo'],
    report,
  );

  await cleanCollection(
    'University',
    () => prisma.university.findMany(),
    (id, data) => prisma.university.update({ where: { id }, data }),
    ['name', 'description', 'admissionRequirements', 'englishRequirements', 'scholarshipDetails'],
    report,
  );

  await cleanCollection(
    'User',
    () => prisma.user.findMany(),
    (id, data) => prisma.user.update({ where: { id }, data }),
    ['name', 'email'],
    report,
  );

  console.log(JSON.stringify({ updatedRecords: report.length, details: report }, null, 2));
}

main()
  .catch((err) => {
    console.error('Failed brand cleanup:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
