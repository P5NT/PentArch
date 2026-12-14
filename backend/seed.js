import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // 1. Create Admin User (Password: pentagon2024)
  const hashedPassword = await bcrypt.hash('pentagon2024', 10);
  await prisma.admin.upsert({
    where: { username: 'pentagon' },
    update: {},
    create: {
      username: 'pentagon',
      password: hashedPassword,
    },
  });
  console.log('✅ Admin created (Username: pentagon, Password: pentagon2024)');

  // 2. Seed Profile
  await prisma.profile.upsert({
    where: { id: 'main' },
    update: {},
    create: {
      id: 'main',
      name: 'Oluwadara AKINOLA',
      identity: 'P3ntagon',
      title: 'Graphic Designer & Web Developer',
      tagline: 'Five Sides. One Standard.',
      description: "I'm a multidisciplinary creative passionate about transforming ideas into meaningful visual experiences and functional digital solutions. I specialise in Brand Identity, Graphic Design, and Web Development, combining creativity, strategy, and technology to create work that communicates, connects, and makes an impression.",
      photo: 'images/Me.jpeg',
      specialisations: ['Brand Identity', 'Graphic Design', 'Web Development']
    },
  });
  console.log('✅ Profile seeded');

  // 3. Seed Settings
  await prisma.settings.upsert({
    where: { id: 'main' },
    update: {},
    create: {
      id: 'main',
      siteTitle: 'P3ntagon — Oluwadara AKINOLA',
      description: 'Personal portfolio of Oluwadara AKINOLA (P3ntagon) — Graphic Designer & Web Developer.',
      copyright: `© ${new Date().getFullYear()} P3ntagon. All rights reserved.`,
      whatsapp: '2348169180189',
      defaultCurrency: 'NGN'
    }
  });
  console.log('✅ Settings seeded');

  // 4. Seed About
  await prisma.about.upsert({
    where: { id: 'main' },
    update: {},
    create: {
      id: 'main',
      heading: 'A Multidisciplinary Creative',
      biography: 'I am Oluwadara Akinola, known professionally as P3ntagon. My work sits at the intersection of visual design and digital craft — building brands and interfaces that feel considered, intentional, and built to last.',
      background: 'With experience across design and development, I bring both an eye for aesthetics and the technical skill to bring ideas to life in the browser.',
      philosophy: 'Five sides, one standard. Every project — regardless of discipline — is held to the same measure of quality, clarity, and purpose.',
      published: true
    }
  });
  console.log('✅ About seeded');

    // 5. Seed Categories
  const catWeb = await prisma.category.upsert({
    where: { id: 'cat_web' },
    update: {},
    create: { id: 'cat_web', name: 'Web Development', order: 1 }
  });
  const catBrand = await prisma.category.upsert({
    where: { id: 'cat_brand' },
    update: {},
    create: { id: 'cat_brand', name: 'Brand Identity', order: 2 }
  });

  // 6. Seed Projects
  await prisma.project.upsert({
    where: { slug: 'aurora-brand-system' },
    update: {},
    create: {
      title: 'Aurora Brand System',
      slug: 'aurora-brand-system',
      shortDescription: 'A complete brand identity system for a modern lifestyle label.',
      description: 'Aurora needed a brand that felt both timeless and contemporary.',
      date: new Date('2024-06-01'),
      tools: 'Illustrator, Figma',
      type: 'Brand Identity',
      featured: true,
      status: 'published',
      order: 1,
      categoryId: catBrand.id
    }
  });

  await prisma.project.upsert({
    where: { slug: 'portfolio-concept-vol-1' },
    update: {},
    create: {
      title: 'Portfolio Concept — Vol. 1',
      slug: 'portfolio-concept-vol-1',
      shortDescription: 'An experimental portfolio concept exploring editorial layouts.',
      description: 'A practice website concept built to test editorial grid systems.',
      date: new Date('2024-09-15'),
      tools: 'HTML, CSS, JavaScript',
      type: 'Web Concept',
      featured: true,
      status: 'published',
      order: 2,
      acqEnabled: true,
      acqStatus: 'available',
      priceNGN: '150000',
      priceUSD: '200',
      acqDescription: 'Original concept available for acquisition.',
      acqCustomisable: true,
      categoryId: catWeb.id
    }
  });

  console.log('✅ Categories and Projects seeded');

    // 7. Seed Services
  await prisma.service.upsert({
    where: { id: 'svc_001' },
    update: {},
    create: { id: 'svc_001', name: 'Brand Identity', shortDescription: 'Logos & visual systems.', description: 'Full brand identity service.', startingPrice: 'From ₦150,000', order: 1 }
  });
  await prisma.service.upsert({
    where: { id: 'svc_002' },
    update: {},
    create: { id: 'svc_002', name: 'Web Development', shortDescription: 'Fast, responsive websites.', description: 'Custom frontend development.', startingPrice: 'From ₦200,000', order: 2 }
  });

  // 8. Seed Contacts
  await prisma.contact.upsert({
    where: { id: 'c_wa' },
    update: {},
    create: { id: 'c_wa', type: 'whatsapp', label: 'WhatsApp', value: '+2348169180189', url: 'https://wa.me/2348169180189', order: 1 }
  });
  await prisma.contact.upsert({
    where: { id: 'c_email' },
    update: {},
    create: { id: 'c_email', type: 'email', label: 'Email', value: 'hello@p3ntagon.com', url: 'mailto:hello@p3ntagon.com', order: 2 }
  });

  console.log('✅ Services and Contacts seeded');

  console.log('🚀 Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });