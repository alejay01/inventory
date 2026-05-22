import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// --- CUSTOMER ENDPOINTS ---

// Login or Signup
app.post('/api/auth/login', async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'Phone required' });

  try {
    let user = await prisma.user.findUnique({
      where: { phone },
      include: { coupons: true }
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          phone,
          name: 'New Guest',
          points: 100, // Signup bonus
          spins: 1 // 1 free spin on signup
        },
        include: { coupons: true }
      });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Fetch User
app.get('/api/user/:phone', async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { phone: req.params.phone },
      include: { coupons: true }
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Gamification Actions
app.post('/api/user/:phone/add-spin', async (req, res) => {
  try {
    const user = await prisma.user.update({
      where: { phone: req.params.phone },
      data: { spins: { increment: 1 } },
      include: { coupons: true }
    });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/user/:phone/use-spin', async (req, res) => {
  const { rewardPoints } = req.body;
  try {
    const user = await prisma.user.update({
      where: { phone: req.params.phone },
      data: { 
        spins: { decrement: 1 },
        points: { increment: rewardPoints || 0 }
      },
      include: { coupons: true }
    });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- ADMIN & STAFF ENDPOINTS ---

app.post('/api/staff/record-visit', async (req, res) => {
  const { phone, amount } = req.body;
  try {
    const earnedPoints = Math.floor(amount * 10);
    const user = await prisma.user.update({
      where: { phone },
      data: { 
        points: { increment: earnedPoints },
        visits: { increment: 1 }
      },
      include: { coupons: true }
    });
    
    // Add audit log
    await prisma.auditLog.create({
      data: {
        action: 'RECORD_VISIT',
        details: `Recorded $${amount} visit for ${phone}. Added ${earnedPoints} points.`,
        staffId: user.id // Mocked staff ID
      }
    });

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/staff/redeem-coupon', async (req, res) => {
  const { serial } = req.body;
  try {
    const coupon = await prisma.reward.update({
      where: { serial },
      data: { status: 'REDEEMED', redeemedAt: new Date() }
    });
    
    const user = await prisma.user.findUnique({
      where: { id: coupon.userId },
      include: { coupons: true }
    });
    
    // Add audit log
    await prisma.auditLog.create({
      data: {
        action: 'REDEEM_COUPON',
        details: `Redeemed coupon ${serial} for user ${user.phone}.`,
        staffId: user.id // Mocked staff ID
      }
    });

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Adjust Points
app.post('/api/admin/adjust-points', async (req, res) => {
  const { phone, amount, reason, staffName } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const newPoints = Math.max(0, user.points + amount);

    const updatedUser = await prisma.user.update({
      where: { phone },
      data: { points: newPoints },
      include: { coupons: true }
    });

    // Create Audit Log
    const log = await prisma.auditLog.create({
      data: {
        action: amount >= 0 ? 'ADD_POINTS' : 'REVOKE_POINTS',
        details: `Adjusted points by ${amount} for user ${phone}. Reason: ${reason}`,
        staffId: user.id 
      }
    });

    res.json({ user: updatedUser, log });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Fetch Audit Logs
app.get('/api/admin/audit-logs', async (req, res) => {
  try {
    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50
    });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Boudin Rewards API running on http://localhost:${PORT}`);
});
