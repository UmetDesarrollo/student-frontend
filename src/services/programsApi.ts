import type { ProgramWithCampus } from '../types/inscripciones';

// Datos mock de programas (después se reemplazará con llamada real al API)
const programsMock: ProgramWithCampus[] = [
  {
    id: 'p1',
    name: 'Ingeniería en Sistemas',
    description: 'Carrera de Pregrado orientada a desarrollo de software y sistemas.',
    program_type: 'Pregrado',
    modality: 'Presencial',
    campus_id: 'c1',
    duration: '8 semestres',
    price: 3500,
    installments: 8,
    keywords: 'sistemas, software, ingeniería, computación',
    image_url: 'https://example.com/images/ingenieria.jpg',
    created_at: '2026-01-01T08:00:00Z',
    campus: {
      id: 'c1',
      name: 'Campus Central',
      city: 'Quito',
      address: 'Av. Universitaria 123',
      created_at: '2026-01-01T08:00:00Z'
    }
  },
  {
    id: 'p2',
    name: 'MBA Ejecutivo',
    description: 'Programa de Postgrado en administración de empresas.',
    program_type: 'Postgrado',
    modality: 'En línea',
    campus_id: 'c2',
    duration: '2 años',
    price: 5000,
    installments: 4,
    keywords: 'mba, negocios, administración, gestión',
    image_url: 'https://example.com/images/mba.jpg',
    created_at: '2026-01-02T08:00:00Z',
    campus: {
      id: 'c2',
      name: 'Campus Norte',
      city: 'Quito',
      address: 'Calle Norte 456',
      created_at: '2026-01-02T08:00:00Z'
    }
  },
  {
    id: 'p3',
    name: 'Técnico en Marketing Digital',
    description: 'Carrera de Profesionalización orientada a estrategias digitales.',
    program_type: 'Profesionalización',
    modality: 'Semipresencial',
    campus_id: 'c3',
    duration: '1 año',
    price: 1800,
    installments: 3,
    keywords: 'marketing, digital, social media, publicidad',
    image_url: 'https://example.com/images/marketing.jpg',
    created_at: '2026-01-03T08:00:00Z',
    campus: {
      id: 'c3',
      name: 'Campus Guayaquil',
      city: 'Guayaquil',
      address: 'Av. del Puerto 789',
      created_at: '2026-01-03T08:00:00Z'
    }
  }
];

// Servicio de API para programas
export const programsApi = {
  getAll: async (): Promise<ProgramWithCampus[]> => {
    // Simular delay de red
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // TODO: Reemplazar con llamada real al API
    // const response = await fetch('/api/programs');
    // return response.json();

    return programsMock;
  },

  getById: async (id: string): Promise<ProgramWithCampus | undefined> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return programsMock.find((p) => p.id === id);
  },
};
