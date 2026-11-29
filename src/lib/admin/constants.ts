export const LEAD_STATUSES = ['new', 'contacted', 'quoted', 'follow_up', 'won', 'lost'] as const;
export const STATUS_LABEL: Record<string, string> = { new: 'New', contacted: 'Contacted', quoted: 'Quote sent', follow_up: 'Follow-up', won: 'Booked', lost: 'Lost' };
export const STATUS_TONE: Record<string, 'blue' | 'green' | 'amber' | 'rose' | 'slate' | 'violet'> = { new: 'blue', contacted: 'violet', quoted: 'amber', follow_up: 'amber', won: 'green', lost: 'slate' };
export const KIND_LABEL: Record<string, string> = { holiday: 'Holiday', 'tailor-made': 'Tailor-made trip', visa: 'Visa', forex: 'Forex', corporate: 'Corporate / MICE', insurance: 'Insurance', general: 'General' };
export const SOURCES = ['website', 'walk-in', 'phone', 'whatsapp', 'referral', 'social', 'corporate', 'other'];
