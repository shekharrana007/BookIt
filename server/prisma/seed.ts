import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.booking.deleteMany();
  await prisma.slot.deleteMany();
  await prisma.experience.deleteMany();
  await prisma.promoCode.deleteMany();

  await prisma.promoCode.createMany({
    data: [
      { code: 'SAVE10', type: 'PERCENT', value: 10, active: true },
      { code: 'FLAT100', type: 'FLAT', value: 100, active: true }
    ]
  });

  await prisma.experience.createMany({
    data: [
      {
        title: 'Sunrise Hot Air Balloon Ride',
        location: 'Cappadocia, Turkey',
        coverImageUrl: 'https://images.unsplash.com/photo-1504198453319-5ce911bafcde?q=80&w=1600&auto=format&fit=crop',
        basePrice: 12000,
        rating: 4.8,
        shortDescription: 'Float above fairy chimneys at sunrise.',
        longDescription: 'Experience the magic of Cappadocia at dawn. Enjoy panoramic views, gentle winds, and a serene glide as the sun paints the sky.'
      },
      {
        title: 'Snorkeling with Turtles',
        location: 'Maui, Hawaii',
        coverImageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1600&auto=format&fit=crop',
        basePrice: 8000,
        rating: 4.6,
        shortDescription: 'Crystal clear waters and vibrant marine life.',
        longDescription: 'Guided snorkeling tour ideal for beginners and families. Spot turtles, reef fish, and corals in protected bays.'
      },
      {
        title: 'Northern Lights Chase',
        location: 'Tromsø, Norway',
        coverImageUrl: 'https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?q=80&w=1600&auto=format&fit=crop',
        basePrice: 15000,
        rating: 4.7,
        shortDescription: 'Hunt the Aurora with pros.',
        longDescription: 'Small-group aurora hunting with expert guides, hot drinks, and photography tips for the best experience.'
      }
    ]
  });

  const list = await prisma.experience.findMany();

  const now = new Date();
  const addDays = (d: number) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

  for (const exp of list) {
    await prisma.slot.createMany({
      data: [
        { experienceId: exp.id, date: addDays(1), capacity: 8 },
        { experienceId: exp.id, date: addDays(2), capacity: 10 },
        { experienceId: exp.id, date: addDays(3), capacity: 6 }
      ]
    });
  }

  const slots = await prisma.slot.findMany();
  if (slots[0]) {
    await prisma.slot.update({ where: { id: slots[0].id }, data: { bookedCount: 1 } });
  }

  console.log('Seed completed.');
}

main().finally(async () => {
  await prisma.$disconnect();
});
