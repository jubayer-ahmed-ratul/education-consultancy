import 'dotenv/config';
import path from 'node:path';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const prisma = new PrismaClient();

async function main() {
  await prisma.aboutPage.upsert({
    where: { key: 'about-page' },
    update: {
      whoWeAreTitle: 'About StudySphere',
      whoWeAreBody:
        'Empowering Bangladeshi students with transparent admissions advisory, merit scholarship strategy, and high-integrity visa counseling since 2015.',
      establishmentYear: '2015',
      companyOverview:
        'StudySphere was founded in Dhaka with a clear mission: to make global higher education accessible without confusion, hidden fees, or unrealistic promises.\n\nOver the past decade, our certified counselors have guided thousands of undergraduate and postgraduate applicants into Russell Group UK universities, Canadian U15 institutions, Australian Group of Eight campuses, and leading tuition-free German public universities.',
      overviewImageUrl: '/about-counseling.jpg',
      impactStats: [
        { value: '4,500+', label: 'Students Counseled' },
        { value: '120+', label: 'Partner Universities' },
        { value: '98.4%', label: 'Visa Success Rate' },
        { value: '12+', label: 'Study Destinations' },
      ],
      chairmanName: 'Mahmudul Hasan Chowdhury',
      chairmanTitle: 'Founder & Managing Director, StudySphere',
      chairmanPortraitUrl: '/story-1.jpg',
      chairmanMessage:
        'Every student deserves honest, research-backed guidance when making one of the biggest academic and financial decisions of their life. At StudySphere, we measure our success not by application volume, but by every student who lands on campus confident, well-funded, and prepared for their global career.',
      teamMembers: [
        {
          name: 'Farhana Yasmin',
          designation: 'Head of Global Admissions',
          photoUrl: '/story-2.jpg',
          bio: '10+ years placing STEM and business applicants into UK Russell Group and Canadian U15 universities.',
          email: 'admissions@studysphere.com.bd',
        },
        {
          name: 'Tariqul Islam',
          designation: 'Senior Visa & Compliance Lead',
          photoUrl: '/story-3.jpg',
          bio: 'Specializes in UKVI Student Route, Australian GS assessments, and Canadian Study Permit audits.',
          email: 'visa@studysphere.com.bd',
        },
        {
          name: 'Nadia Rahman',
          designation: 'Lead SOP & Scholarship Mentor',
          photoUrl: '/story-4.jpg',
          bio: 'Mentors Master’s and PhD candidates for Chevening, DAAD, and university merit bursaries.',
          email: 'editorial@studysphere.com.bd',
        },
        {
          name: 'Sajjad Hossain',
          designation: 'Europe & Germany Pathway Advisor',
          photoUrl: '/about-students.jpg',
          bio: 'Guides engineering and CS applicants through uni-assist, APS, and Sperrkonto documentation.',
          email: 'europe@studysphere.com.bd',
        },
      ],
      whyChooseUs: [
        {
          title: '100% Transparent Advisory',
          description:
            'Clear tuition breakdowns, honest eligibility feedback, and zero hidden charges from day one.',
        },
        {
          title: 'Profile-First Matching',
          description:
            'Every university shortlist is tailored to your CGPA, IELTS/PTE score, budget, and career goals.',
        },
        {
          title: 'Dedicated Visa Compliance',
          description:
            'Thorough financial document auditing, SOP/GS review, and mock embassy interviews.',
        },
        {
          title: 'End-to-End Student Support',
          description:
            'From offer letter and scholarship applications to accommodation and pre-departure briefings.',
        },
      ],
      ctaHeading: 'Ready to Start Your Global Journey?',
      ctaButtonText: 'Book Free Consultation',
      ctaButtonLink: '/apply',
    },
    create: {
      key: 'about-page',
      whoWeAreTitle: 'About StudySphere',
      whoWeAreBody:
        'Empowering Bangladeshi students with transparent admissions advisory, merit scholarship strategy, and high-integrity visa counseling since 2015.',
      establishmentYear: '2015',
      companyOverview:
        'StudySphere was founded in Dhaka with a clear mission: to make global higher education accessible without confusion, hidden fees, or unrealistic promises.\n\nOver the past decade, our certified counselors have guided thousands of undergraduate and postgraduate applicants into Russell Group UK universities, Canadian U15 institutions, Australian Group of Eight campuses, and leading tuition-free German public universities.',
      overviewImageUrl: '/about-counseling.jpg',
      impactStats: [
        { value: '4,500+', label: 'Students Counseled' },
        { value: '120+', label: 'Partner Universities' },
        { value: '98.4%', label: 'Visa Success Rate' },
        { value: '12+', label: 'Study Destinations' },
      ],
      chairmanName: 'Mahmudul Hasan Chowdhury',
      chairmanTitle: 'Founder & Managing Director, StudySphere',
      chairmanPortraitUrl: '/story-1.jpg',
      chairmanMessage:
        'Every student deserves honest, research-backed guidance when making one of the biggest academic and financial decisions of their life. At StudySphere, we measure our success not by application volume, but by every student who lands on campus confident, well-funded, and prepared for their global career.',
      teamMembers: [
        {
          name: 'Farhana Yasmin',
          designation: 'Head of Global Admissions',
          photoUrl: '/story-2.jpg',
          bio: '10+ years placing STEM and business applicants into UK Russell Group and Canadian U15 universities.',
          email: 'admissions@studysphere.com.bd',
        },
        {
          name: 'Tariqul Islam',
          designation: 'Senior Visa & Compliance Lead',
          photoUrl: '/story-3.jpg',
          bio: 'Specializes in UKVI Student Route, Australian GS assessments, and Canadian Study Permit audits.',
          email: 'visa@studysphere.com.bd',
        },
        {
          name: 'Nadia Rahman',
          designation: 'Lead SOP & Scholarship Mentor',
          photoUrl: '/story-4.jpg',
          bio: 'Mentors Master’s and PhD candidates for Chevening, DAAD, and university merit bursaries.',
          email: 'editorial@studysphere.com.bd',
        },
        {
          name: 'Sajjad Hossain',
          designation: 'Europe & Germany Pathway Advisor',
          photoUrl: '/about-students.jpg',
          bio: 'Guides engineering and CS applicants through uni-assist, APS, and Sperrkonto documentation.',
          email: 'europe@studysphere.com.bd',
        },
      ],
      whyChooseUs: [
        {
          title: '100% Transparent Advisory',
          description:
            'Clear tuition breakdowns, honest eligibility feedback, and zero hidden charges from day one.',
        },
        {
          title: 'Profile-First Matching',
          description:
            'Every university shortlist is tailored to your CGPA, IELTS/PTE score, budget, and career goals.',
        },
        {
          title: 'Dedicated Visa Compliance',
          description:
            'Thorough financial document auditing, SOP/GS review, and mock embassy interviews.',
        },
        {
          title: 'End-to-End Student Support',
          description:
            'From offer letter and scholarship applications to accommodation and pre-departure briefings.',
        },
      ],
      ctaHeading: 'Ready to Start Your Global Journey?',
      ctaButtonText: 'Book Free Consultation',
      ctaButtonLink: '/apply',
    },
  });

  await prisma.contactPage.upsert({
    where: { key: 'contact-page' },
    update: {
      headerTitle: 'Contact StudySphere',
      headerSubtitle:
        'Visit our Dhaka advisory center or reach our admissions counselors online.',
      address: 'House 42, Road 11, Banani, Dhaka 1213, Bangladesh',
      phones: ['+880 1711-000123', '+880 2-55042100'],
      whatsappNumber: '+8801711000123',
      emails: ['admissions@studysphere.com.bd', 'support@studysphere.com.bd'],
      officeHours: 'Sun–Thu: 10:00 AM – 6:30 PM | Sat: 11:00 AM – 5:00 PM',
      mapLatitude: 23.7937,
      mapLongitude: 90.4066,
      mapZoom: 15,
      mapAddress: 'Road 11, Banani, Dhaka 1213, Bangladesh',
      mapEmbedUrl: 'https://maps.google.com/maps?q=23.7937,90.4066&z=15&output=embed',
      ctaHeading: 'Send Us a Consultation Inquiry',
    },
    create: {
      key: 'contact-page',
      headerTitle: 'Contact StudySphere',
      headerSubtitle:
        'Visit our Dhaka advisory center or reach our admissions counselors online.',
      address: 'House 42, Road 11, Banani, Dhaka 1213, Bangladesh',
      phones: ['+880 1711-000123', '+880 2-55042100'],
      whatsappNumber: '+8801711000123',
      emails: ['admissions@studysphere.com.bd', 'support@studysphere.com.bd'],
      officeHours: 'Sun–Thu: 10:00 AM – 6:30 PM | Sat: 11:00 AM – 5:00 PM',
      mapLatitude: 23.7937,
      mapLongitude: 90.4066,
      mapZoom: 15,
      mapAddress: 'Road 11, Banani, Dhaka 1213, Bangladesh',
      mapEmbedUrl: 'https://maps.google.com/maps?q=23.7937,90.4066&z=15&output=embed',
      ctaHeading: 'Send Us a Consultation Inquiry',
    },
  });

  console.log('Seeded AboutPage and ContactPage defaults successfully.');
}

main()
  .catch((err) => {
    console.error('Failed to seed AboutPage and ContactPage:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
