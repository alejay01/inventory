import { create } from 'zustand';

// Seed data
const initialUser = {
  id: 'u1',
  name: 'Larry',
  phone: '555-0100',
  points: 1450,
  tier: 'Boudin Regular',
  visits: 7, // Out of 10 for passport
  spins: 1, // Number of gamification spins available
  coupons: [
    {
      id: 'c1',
      title: 'Free Boudin Ball',
      description: 'Redeemable for 1 free original or flaming hot boudin ball.',
      serial: 'TBC-2605-A1B2',
      status: 'issued',
    }
  ]
};

export const useStore = create((set) => ({
  currentUser: null,
  role: 'customer', // 'customer', 'staff', 'admin'
  auditLogs: [
    { id: 'a1', date: new Date().toISOString(), action: 'SYSTEM_START', details: 'System initialized.', staff: 'System' }
  ],
  setRole: (role) => set({ role }),
  
  login: (phone) => {
    // Mock login that just logs in the initialUser for any phone number
    set({ currentUser: { ...initialUser, phone } });
  },

  logout: () => {
    set({ currentUser: null, role: 'customer' });
  },
  
  // Actions
  recordVisit: (amount) => set((state) => {
    const newPoints = state.currentUser.points + Math.floor(amount * 10);
    let newVisits = state.currentUser.visits + 1;
    let newCoupons = [...state.currentUser.coupons];
    
    // 10 visit milestone
    if (newVisits >= 10) {
      newVisits = 0;
      newCoupons.push({
        id: `c${Date.now()}`,
        title: '10-Visit Boudin Reward',
        description: 'Thank you for your loyalty! Enjoy a free side.',
        serial: `TBC-VISIT-${Math.floor(Math.random()*10000)}`,
        status: 'issued',
      });
    }

    return {
      currentUser: {
        ...state.currentUser,
        points: newPoints,
        visits: newVisits,
        coupons: newCoupons
      }
    };
  }),

  redeemCoupon: (couponId) => set((state) => ({
    currentUser: {
      ...state.currentUser,
      coupons: state.currentUser.coupons.map(c => 
        c.id === couponId ? { ...c, status: 'redeemed' } : c
      )
    }
  })),

  useSpin: () => set((state) => ({
    currentUser: {
      ...state.currentUser,
      spins: Math.max(0, state.currentUser.spins - 1)
    }
  })),

  addSpin: () => set((state) => ({
    currentUser: {
      ...state.currentUser,
      spins: state.currentUser.spins + 1
    }
  })),

  // Admin Actions
  adjustPoints: (amount, reason, staffName) => set((state) => {
    if (!state.currentUser) return state;
    const newPoints = Math.max(0, state.currentUser.points + amount);
    
    const newLog = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      action: amount >= 0 ? 'ADD_POINTS' : 'REVOKE_POINTS',
      details: `Adjusted points by ${amount} for user ${state.currentUser.phone}. Reason: ${reason}`,
      staff: staffName
    };

    return {
      currentUser: { ...state.currentUser, points: newPoints },
      auditLogs: [newLog, ...state.auditLogs]
    };
  })
}));
