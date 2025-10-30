import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

dotenv.config();

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

// GET /experiences - list
app.get('/experiences', async (_req, res) => {
  const items = await prisma.experience.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      title: true,
      location: true,
      coverImageUrl: true,
      basePrice: true,
      rating: true,
      shortDescription: true
    }
  });
  res.json({ data: items });
});

// GET /experiences/:id - details with slots
app.get('/experiences/:id', async (req, res) => {
  const id = Number(req.params.id);
  const experience = await prisma.experience.findUnique({
    where: { id },
    include: { slots: { orderBy: { date: 'asc' } } }
  });
  if (!experience) return res.status(404).json({ error: 'Not found' });
  res.json({ data: experience });
});

// POST /promo/validate
const PromoSchema = z.object({ code: z.string().trim().toUpperCase() });
app.post('/promo/validate', async (req, res) => {
  const parsed = PromoSchema.safeParse({ code: req.body?.code });
  if (!parsed.success) return res.status(400).json({ error: 'Invalid code' });
  const promo = await prisma.promoCode.findUnique({ where: { code: parsed.data.code } });
  if (!promo || !promo.active) return res.json({ valid: false });
  res.json({ valid: true, type: promo.type, value: promo.value });
});

// POST /bookings - prevent double booking for same slot
const BookingSchema = z.object({
  experienceId: z.number().int().positive(),
  slotId: z.number().int().positive(),
  name: z.string().min(2),
  email: z.string().email(),
  promoCode: z.string().optional()
});

app.post('/bookings', async (req, res) => {
  const parsed = BookingSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid payload' });

  const { experienceId, slotId, name, email, promoCode } = parsed.data;

  const slot = await prisma.slot.findUnique({ where: { id: slotId } });
  if (!slot || slot.experienceId !== experienceId) return res.status(400).json({ error: 'Invalid slot' });
  if (slot.capacity <= slot.bookedCount) return res.status(409).json({ error: 'Sold out' });

  let discountAmount = 0;
  if (promoCode) {
    const promo = await prisma.promoCode.findUnique({ where: { code: promoCode.toUpperCase() } });
    if (promo && promo.active) {
      const exp = await prisma.experience.findUnique({ where: { id: experienceId } });
      if (exp) {
        if (promo.type === 'PERCENT') discountAmount = Math.round((exp.basePrice * promo.value) / 100);
        if (promo.type === 'FLAT') discountAmount = promo.value;
      }
    }
  }

  // Use transaction to prevent race conditions
  const result = await prisma.$transaction(async (tx) => {
    const current = await tx.slot.findUnique({ where: { id: slotId }, select: { bookedCount: true, capacity: true } });
    if (!current) throw new Error('Slot missing');
    if (current.bookedCount >= current.capacity) throw new Error('Sold out');

    await tx.slot.update({ where: { id: slotId }, data: { bookedCount: { increment: 1 } } });

    const booking = await tx.booking.create({
      data: { experienceId, slotId, name, email, promoCode: promoCode?.toUpperCase() || null, discountAmount }
    });
    return booking;
  });

  res.status(201).json({ data: result });
});

app.get('/', (_req, res) => res.send('BookIt API')); 

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${PORT}`);
});
