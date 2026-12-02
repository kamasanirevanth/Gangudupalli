export interface SarpanchRecord {
  id: string;
  year: number;
  name: string;
  reservationCategory: string | null;
  milestones: string[];
}

export const INITIAL_SARPANCH_RECORDS: SarpanchRecord[] = [
  { id: '1995', year: 1995, name: 'K NandaKumari', reservationCategory: null, milestones: [] },
  { id: '2001', year: 2001, name: 'B Muragaiah', reservationCategory: null, milestones: [] },
  { id: '2006', year: 2006, name: 'B Muragaiah', reservationCategory: null, milestones: [] },
  { id: '2013', year: 2013, name: 'P Narayana Reddy', reservationCategory: null, milestones: [] },
  { id: '2021', year: 2021, name: 'B Dharma Reddy', reservationCategory: null, milestones: [] },
  { id: '2026', year: 2026, name: 'B Guravamma', reservationCategory: null, milestones: [] },
];
