// Shared mock data for activities
export interface Activity {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  date: string;
  time: string;
  location: string;
  price: string;
  status: string;
  participants: {
    current: number;
    total: number;
  };
  estimatedRevenue: string;
  availability: string;
  requirements: string[];
  included: string[];
  participantsList: {
    id: string;
    name: string;
    email: string;
    status: string;
  }[];
  // Schema-aligned fields
  banner: string; // Changed from 'image' to 'banner'
  categoryId: string; // Changed from 'category' to 'categoryId'
  startDate: Date;
  endDate: Date;
  requiresDocumentation: boolean;
  requiredItems: string[]; // Renamed from 'requirements'
  includedItems: string[]; // Renamed from 'included'
  badge?: string;
  highlighted: boolean;
  formStatus: string; // Using different name to avoid confusion with display status
}

export const mockActivities: Record<string, Activity> = {
  '1': {
    id: '1',
    title: 'Retiro de Yoga en Patagonia',
    subtitle: 'Gestiona los detalles de tu experiencia',
    description:
      'Un retiro transformador de 3 días en el corazón de la Patagonia, combinando práctica de yoga con la belleza natural del lugar.',
    date: '15 Mar, 2024',
    time: '09:00 - 18:00',
    location: 'El Calafate, Patagonia',
    price: '$250',
    status: 'Llenándose',
    participants: {
      current: 12,
      total: 15,
    },
    estimatedRevenue: '$3000',
    availability: '3 lugares',
    requirements: [
      'Nivel básico de yoga',
      'Ropa cómoda para ejercicio',
      'Botella de agua reutilizable',
    ],
    included: [
      'Todas las comidas',
      'Transporte desde el centro',
      'Equipo de yoga',
      'Guía certificado',
    ],
    participantsList: [
      {
        id: '1',
        name: 'María González',
        email: 'maria@email.com',
        status: 'confirmado',
      },
      {
        id: '2',
        name: 'Carlos Rodríguez',
        email: 'carlos@email.com',
        status: 'confirmado',
      },
      {
        id: '3',
        name: 'Ana López',
        email: 'ana@email.com',
        status: 'pendiente',
      },
    ],
    // Schema-aligned fields
    banner: '',
    categoryId: 'otros-uuid-here',
    startDate: new Date('2024-03-15T09:00:00'),
    endDate: new Date('2024-03-15T18:00:00'),
    requiresDocumentation: true,
    requiredItems: [
      'Nivel básico de yoga',
      'Ropa cómoda para ejercicio',
      'Botella de agua reutilizable',
    ],
    includedItems: [
      'Todas las comidas',
      'Transporte desde el centro',
      'Equipo de yoga',
      'Guía certificado',
    ],
    badge: 'featured',
    highlighted: false,
    formStatus: 'active',
  },
};

// Helper function to get activity by ID
export function getActivityById(id: string): Activity | undefined {
  return mockActivities[id];
}

// Helper function to transform activity data for the form
export function transformActivityForForm(activity: Activity) {
  return {
    banner: activity.banner,
    title: activity.title,
    categoryId: activity.categoryId,
    date: new Date(activity.date),
    startDate: activity.startDate,
    endDate: activity.endDate,
    location: activity.location,
    description: activity.description,
    requiresDocumentation: activity.requiresDocumentation,
    status: activity.formStatus,
    requiredItems: activity.requiredItems,
    includedItems: activity.includedItems,
    badge: activity.badge,
    highlighted: activity.highlighted,
  };
}
