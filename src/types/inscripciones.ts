export interface Campus {
  id: string;
  name: string;
  city: string;
  address: string;
  created_at: string;
}

export interface Program {
  id: string;
  name: string;
  description: string;
  program_type: 'Pregrado' | 'Postgrado' | 'Profesionalización';
  modality: 'Presencial' | 'En línea' | 'Semipresencial';
  campus_id: string;
  duration: string;
  price: number;
  installments: number;
  keywords: string;
  image_url: string;
  created_at: string;
}

export interface ProgramWithCampus extends Program {
  campus?: Campus;
}

export interface PreInvoice {
  id: string;
  program_id: string;
  invoice_number: string;
  student_name: string;
  student_email: string;
  student_phone: string;
  amount: number;
  created_at: string;
  expires_at: string;
}

export interface SearchFilters {
  query: string;
  programType: string;
  modality: string;
  city: string;
}