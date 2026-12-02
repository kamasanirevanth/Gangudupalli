export type Language = 'te' | 'en';
export type ThemeMode = 'light' | 'dark';
export type NetworkQuality = 'fast' | 'moderate' | 'slow' | 'offline';

export interface VoucherRecord {
  id: number;
  vouchertype: string;
  v_id: number;
  voucherno: string;
  voucherdate: string;
  amount: string;
  status: string;
  vendor: string;
  entityCode: number;
}

export interface SecretariatOfficer {
  emp_img: string;
  emp_name: string;
  emp_name_en?: string;
  desig: string;
  desig_en?: string;
  phone_no: string;
  Status?: string;
  comments?: string;
}

export interface Representative {
  id: string;
  nameTe: string;
  nameEn: string;
  roleTe: string;
  roleEn: string;
  ward?: number;
  phone: string;
  photo: string;
  featured?: boolean;
}

export interface PublicHoliday {
  nameEn: string;
  nameTe: string;
  date: string; // YYYY-MM-DD
  dayEn: string;
}

export interface PanchayatFact {
  id: number;
  categoryTe: string;
  categoryEn: string;
  factTe: string;
  factEn: string;
  reference: string;
}