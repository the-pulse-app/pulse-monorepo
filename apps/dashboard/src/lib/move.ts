import type { LucideIcon } from 'lucide-react';
import { BarChart3, Eye, History, Users } from 'lucide-react';

import cabalgataImg from '../../../lovable-move/src/assets/activities/cabalgata.jpg';
import ciclismoImg from '../../../lovable-move/src/assets/activities/ciclismo.jpg';
import kiteImg from '../../../lovable-move/src/assets/activities/kite.jpg';
import paracaidismoImg from '../../../lovable-move/src/assets/activities/paracaidismo.jpg';
import runningImg from '../../../lovable-move/src/assets/activities/running.jpg';
import surfImg from '../../../lovable-move/src/assets/activities/surf.jpg';
import trekkingImg from '../../../lovable-move/src/assets/activities/trekking.jpg';

export type MoveSectionId =
  | 'dashboard'
  | 'credits'
  | 'experiences'
  | 'employees';

export type MoveSidebarItem = {
  id: MoveSectionId;
  title: string;
  url: '/move' | '/credits' | '/experiences' | '/employees';
  icon: LucideIcon;
};

export type Experience = {
  id: number;
  name: string;
  image: string;
  credits: number;
  badge: string;
  available: number;
  location: string;
  nextWindow: string;
};

export type Transaction = {
  id: number;
  label: string;
  date: string;
  amount: string;
  kind: 'Carga' | 'Canje' | 'Retorno';
  status: 'Completado' | 'Pendiente' | 'Procesado';
};

export type EmployeeCredit = {
  name: string;
  email: string;
  team: string;
  creditsLeft: number;
  lastActivity: string;
  status: 'Healthy' | 'Low' | 'At risk';
  avatar: string;
};

export type ActivityEvent = {
  label: string;
  detail: string;
  amount: string;
  tone: 'load' | 'activity' | 'return';
};

export type TrendPoint = {
  week: string;
  credits: number;
  previousCredits: number;
};

export type EmployeeSummary = {
  area: string;
  active: number;
  totalCredits: number;
};

export type MoveKpi = {
  title: string;
  value: string;
  delta: string;
  deltaTone: 'up' | 'flat';
  sub: string;
  accent: 'lime' | 'celeste' | 'orange' | 'white';
  valueClass: string;
  variant?: 'default' | 'ring';
  progress?: number;
  progressLabel?: string;
};

export const company = {
  name: 'Banco Galicia',
  plan: 'Incentivos para RRHH',
  employees: 4200,
  availableTickets: 340,
  distributedTickets: 160,
  monthlyBudget: '$2.400.000',
} as const;

export const moveSidebarItems: MoveSidebarItem[] = [
  { id: 'dashboard', title: 'Dashboard', url: '/move', icon: BarChart3 },
  { id: 'credits', title: 'Créditos', url: '/credits', icon: History },
  {
    id: 'experiences',
    title: 'Experiencias',
    url: '/experiences',
    icon: Eye,
  },
  {
    id: 'employees',
    title: 'Empleados',
    url: '/employees',
    icon: Users,
  },
];

export const experiences: Experience[] = [
  {
    id: 0,
    name: 'Media maratón de Buenos Aires',
    image:
      'https://www.masaireweb.com/wp-content/uploads/2025/06/MT13433-scaled-2.jpg',
    credits: 30,
    badge: 'Running Weekend',
    available: 120,
    location: 'Buenos Aires',
    nextWindow: '21 Sep',
  },
  {
    id: 8,
    name: 'Maratón de Buenos Aires',
    image:
      'https://res.cloudinary.com/kavval/image/upload/c_lfill,f_auto,w_1600,h_550,g_auto,q_auto:low/events/amerique-du-sud/argentine/ville-autonome-de-buenos-aires/marathon-de-buenos-aires/fhirt9ijldmtr6yg3tau',
    credits: 40,
    badge: '42K Experience',
    available: 80,
    location: 'Buenos Aires',
    nextWindow: '22 Sep',
  },
  {
    id: 1,
    name: 'Clínica de kitesurf en San Isidro',
    image: kiteImg,
    credits: 30,
    badge: 'Sunset Kite Session',
    available: 12,
    location: 'San Isidro',
    nextWindow: '22 Mar',
  },
  {
    id: 2,
    name: 'Salida MTB Potrerillos',
    image: ciclismoImg,
    credits: 20,
    badge: 'Circuito Andes Oeste',
    available: 20,
    location: 'Mendoza',
    nextWindow: '24 Mar',
  },
  {
    id: 3,
    name: 'Clínica de surf en Pinamar',
    image: surfImg,
    credits: 20,
    badge: 'Dawn Surf Camp',
    available: 15,
    location: 'Pinamar',
    nextWindow: '27 Mar',
  },
  {
    id: 4,
    name: 'Trekking Refugio Frey',
    image: trekkingImg,
    credits: 20,
    badge: 'Travesía Patagonia Norte',
    available: 30,
    location: 'Bariloche',
    nextWindow: '29 Mar',
  },
  {
    id: 5,
    name: 'Cabalgata al atardecer en Córdoba',
    image: cabalgataImg,
    credits: 30,
    badge: 'Sierras Sunset Ride',
    available: 8,
    location: 'Córdoba',
    nextWindow: '30 Mar',
  },
  {
    id: 6,
    name: 'Running Club Costanera Norte',
    image: runningImg,
    credits: 20,
    badge: 'Jueves 19:30',
    available: 50,
    location: 'Buenos Aires',
    nextWindow: '02 Abr',
  },
  {
    id: 7,
    name: 'Salto tándem en Luján',
    image: paracaidismoImg,
    credits: 50,
    badge: 'Sky Dive Day',
    available: 5,
    location: 'Luján',
    nextWindow: '05 Abr',
  },
];

export const transactions: Transaction[] = [
  {
    id: 1,
    label: 'Carga mensual Banco Galicia',
    date: '2026-03-05',
    amount: '+120 Créditos',
    kind: 'Carga',
    status: 'Completado',
  },
  {
    id: 2,
    label: 'Canje Running Club Costanera',
    date: '2026-03-01',
    amount: '-6 Créditos',
    kind: 'Canje',
    status: 'Completado',
  },
  {
    id: 3,
    label: 'Retorno automático por expiración',
    date: '2026-02-20',
    amount: '+18 Créditos',
    kind: 'Retorno',
    status: 'Procesado',
  },
  {
    id: 4,
    label: 'Carga semanal equipo Producto',
    date: '2026-02-15',
    amount: '+40 Créditos',
    kind: 'Carga',
    status: 'Pendiente',
  },
];

export const employeeGroups: EmployeeSummary[] = [
  { area: 'People', active: 12, totalCredits: 420 },
  { area: 'Ventas', active: 18, totalCredits: 510 },
  { area: 'Producto', active: 9, totalCredits: 226 },
  { area: 'Marketing', active: 7, totalCredits: 141 },
];

export const moveKpis: MoveKpi[] = [
  {
    title: 'Experiencias vividas',
    value: '86',
    delta: '+12%',
    deltaTone: 'up',
    sub: '23 canjes confirmados este mes',
    accent: 'lime',
    valueClass: 'text-primary',
  },
  {
    title: 'Empleados activos este mes',
    value: '38',
    delta: '91%',
    deltaTone: 'flat',
    sub: 'del equipo con saldo usó Credits',
    accent: 'celeste',
    valueClass: 'text-[#8FDAFF]',
    variant: 'ring',
    progress: 91,
    progressLabel: '38 / 42',
  },
];

export const employeeCredits: EmployeeCredit[] = [
  {
    name: 'Micaela Perez',
    email: 'micaela.perez@bancogalicia.com',
    team: 'People',
    creditsLeft: 180,
    lastActivity: 'Grant mensual',
    status: 'Healthy',
    avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
  },
  {
    name: 'Agustina Rios',
    email: 'agustina.rios@bancogalicia.com',
    team: 'Ventas',
    creditsLeft: 95,
    lastActivity: 'Canje parcial',
    status: 'Healthy',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
  },
  {
    name: 'Valentin Sosa',
    email: 'valentin.sosa@bancogalicia.com',
    team: 'Producto',
    creditsLeft: 28,
    lastActivity: 'Saldo bajo',
    status: 'Low',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
  },
  {
    name: 'Bruno Funes',
    email: 'bruno.funes@bancogalicia.com',
    team: 'Marketing',
    creditsLeft: 12,
    lastActivity: 'Próximo vencimiento',
    status: 'At risk',
    avatar: 'https://randomuser.me/api/portraits/men/75.jpg',
  },
];

export const recentActivity: ActivityEvent[] = [
  {
    label: 'Micaela Perez',
    detail: 'Recibió carga de bienvenida',
    amount: '+120 Credits',
    tone: 'load',
  },
  {
    label: 'Agustina Rios',
    detail: 'Canjeó Running Club',
    amount: '-6 Credits',
    tone: 'activity',
  },
  {
    label: 'Banco Galicia',
    detail: 'Retorno automático por expiración',
    amount: '+18 Credits',
    tone: 'return',
  },
  {
    label: 'Producto',
    detail: 'Carga de equipo semanal',
    amount: '+40 Credits',
    tone: 'load',
  },
  {
    label: 'Bruno Funes',
    detail: 'Reservó Kitesurf',
    amount: '-3 Credits',
    tone: 'activity',
  },
];

export const trendData: TrendPoint[] = [
  { week: 'W1', credits: 24, previousCredits: 18 },
  { week: 'W2', credits: 33, previousCredits: 24 },
  { week: 'W3', credits: 30, previousCredits: 22 },
  { week: 'W4', credits: 41, previousCredits: 29 },
  { week: 'W5', credits: 48, previousCredits: 34 },
  { week: 'W6', credits: 57, previousCredits: 39 },
  { week: 'W7', credits: 54, previousCredits: 37 },
  { week: 'W8', credits: 66, previousCredits: 44 },
];

export const headerDescriptions: Record<MoveSectionId, string> = {
  dashboard: 'Resumen general de tu cuenta Pulse MOVE',
  credits: 'Gestioná Créditos disponibles, asignaciones y movimientos',
  experiences: 'Catálogo de experiencias disponibles para tu equipo',
  employees: 'Colaboradores con saldo, estado y actividad reciente',
};

export function getMoveSectionId(pathname: string): MoveSectionId {
  if (pathname.startsWith('/credits')) {
    return 'credits';
  }

  if (pathname.startsWith('/experiences')) {
    return 'experiences';
  }

  if (pathname.startsWith('/employees')) {
    return 'employees';
  }

  return 'dashboard';
}
