import { Link, useLocation } from '@tanstack/react-router';
import { useProfileAdminControllerGetMyProfile } from '@pulse/api-client/react';
import { useState, useEffect } from 'react';
import type { ComponentType, CSSProperties, ReactNode } from 'react';
import {
  Home,
  Sparkles,
  Receipt,
  Settings,
  Moon,
  Sun,
  LogOut,
  Tag,
  Type,
  Building2,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useImpersonation } from '@/contexts/ImpersonationContext';
import {
  Sidebar,
  SidebarContent,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  SidebarFooter,
  SidebarHeader,
  useSidebar,
} from './ui/sidebar';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Toaster } from './ui/sonner';

const navigation = [
  {
    title: 'Panel',
    url: '/',
    icon: Home,
  },
  {
    title: 'Actividades',
    url: '/activities',
    icon: Sparkles,
  },
  {
    title: 'Órdenes',
    url: '/orders',
    icon: Receipt,
  },
  // {
  //   title: 'Reservas',
  //   url: '/reservations',
  //   icon: Calendar,
  // },
  // {
  //   title: 'Clientes',
  //   url: '/clients',
  //   icon: Users,
  // },
  // {
  //   title: 'Embajadores',
  //   url: '/ambassadors',
  //   icon: UserCheck,
  // },
  // {
  //   title: 'Analíticas',
  //   url: '/analytics',
  //   icon: BarChart3,
  // },
  // {
  //   title: 'Notificaciones',
  //   url: '/notifications',
  //   icon: Bell,
  // },
  // {
  //   title: 'Mensajes',
  //   url: '/messages',
  //   icon: MessageSquare,
  // },
  {
    title: 'Configuración',
    url: '/settings',
    icon: Settings,
  },
];

const adminNavigation = [
  {
    title: 'Organizaciones',
    url: '/organizations',
    icon: Building2,
  },
  {
    title: 'Categorías',
    url: '/categories',
    icon: Tag,
  },
  {
    title: 'Tipos de Actividad',
    url: '/activity-types',
    icon: Type,
  },
];

function SidebarNavItem({
  title,
  url,
  icon: Icon,
  isActive,
}: {
  title: string;
  url: string;
  icon: ComponentType<{ className?: string }>;
  isActive: boolean;
}) {
  const { closeSidebar } = useSidebar();

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={isActive}
        tooltip={title}
        className="px-4 py-5 text-[0.95rem] font-medium tracking-normal transition-colors text-muted-foreground hover:rounded-xl hover:bg-muted hover:text-foreground data-[active=true]:rounded-xl data-[active=true]:bg-[#2a3b08] data-[active=true]:px-5 data-[active=true]:py-5 data-[active=true]:text-primary [&>a]:flex [&>a]:w-full [&>a]:items-center [&>a]:gap-3 [&>svg]:size-[0.95rem]"
      >
        <Link
          to={url}
          onClick={() => {
            closeSidebar();
          }}
        >
          <Icon className="size-5" />
          <span>{title}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function isPathActive(currentPath: string, itemPath: string) {
  if (itemPath === '/') {
    return currentPath === '/';
  }

  return currentPath === itemPath || currentPath.startsWith(`${itemPath}/`);
}

export function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [isDark, setIsDark] = useState(true);
  const { user, signOut } = useAuth();
  const {
    impersonatedOrganizationName,
    impersonatedOrganizerId,
    stopImpersonation,
  } = useImpersonation();
  const { data: profileData } = useProfileAdminControllerGetMyProfile();

  const isAdmin = profileData?.type === 'admin';

  // Combine navigation items based on admin status
  const allNavigation = [...navigation, ...(isAdmin ? adminNavigation : [])];

  useEffect(() => {
    // Check for saved theme preference or default to dark
    const savedTheme = localStorage.getItem('theme');
    const shouldBeDark = savedTheme ? savedTheme === 'dark' : true;

    setIsDark(shouldBeDark);
    document.documentElement.classList.toggle('dark', shouldBeDark);
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    localStorage.setItem('theme', newTheme ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', newTheme);
  };

  return (
    <SidebarProvider
      defaultOpen={false}
      style={{ '--sidebar-width': '15.75rem' } as CSSProperties}
    >
      <Sidebar className="z-50 bg-[hsl(0_0%_7%)]">
        <SidebarHeader className="border-b border-sidebar-border">
          <div className="px-6 py-8">
            <div className="flex items-center">
              <img
                src="https://landing.thepulseapp.com.ar/logo.svg"
                className="h-[1.4rem] w-auto object-contain"
                alt="Pulse"
              />
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent className="px-4 py-4">
          <SidebarMenu>
            {allNavigation.map((item) => (
              <SidebarNavItem
                key={item.title}
                title={item.title}
                url={item.url}
                icon={item.icon}
                isActive={isPathActive(location.pathname, item.url)}
              />
            ))}
          </SidebarMenu>
        </SidebarContent>

        <SidebarFooter className="p-0">
          {/* User Profile */}
          <SidebarMenu className="gap-0">
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Perfil"
                size="lg"
                className="rounded-none border-t border-sidebar-border px-4 py-4 text-foreground hover:bg-sidebar-accent/40"
              >
                <Avatar className="size-8">
                  <AvatarImage src="" />
                  <AvatarFallback>
                    {user?.email?.charAt(0).toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate text-xs font-bold text-foreground">
                    {user?.email?.split('@')[0] || 'Usuario'}
                  </span>
                  <span className="truncate text-[10px] text-muted-foreground">
                    {user?.email}
                  </span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Cerrar sesión"
                onClick={async () => {
                  if (impersonatedOrganizerId) {
                    await stopImpersonation();
                    return;
                  }

                  await signOut();
                }}
                className="rounded-none border-t border-sidebar-border px-4 py-4 text-xs text-muted-foreground hover:bg-sidebar-accent/40 hover:text-foreground"
              >
                <LogOut className="size-3" />
                <span>Cerrar sesión</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          {impersonatedOrganizationName ? (
            <div className="rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs text-amber-200">
              Impersonating: {impersonatedOrganizationName}
            </div>
          ) : null}
          <div className="ml-auto">
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
              {isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
              <span className="sr-only">Cambiar tema</span>
            </Button>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4">{children}</div>
      </SidebarInset>
      <Toaster />
    </SidebarProvider>
  );
}
