import { Link, useLocation } from '@tanstack/react-router';
import { useState, useEffect } from 'react';
import {
  Home,
  Sparkles,
  BarChart3,
  Calendar,
  Users,
  UserCheck,
  Bell,
  MessageSquare,
  Settings,
  Moon,
  Sun,
  LogOut,
  Tag,
  Type,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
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
} from './ui/sidebar';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Logo } from './Logo';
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

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [isDark, setIsDark] = useState(true);
  const { user, signOut } = useAuth();

  // Check if user is admin or specific allowed emails
  const isAdmin = user?.email === 'santiagoalejadiaz@gmail.com' || user?.email === 'alfredobosch00@gmail.com';

  // Combine navigation items based on admin status
  const allNavigation = [...navigation, ...(isAdmin ? adminNavigation : [])];

  useEffect(() => {
    // Check for saved theme preference or default to dark
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia(
      '(prefers-color-scheme: dark)',
    ).matches;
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
    <SidebarProvider defaultOpen={false}>
      <Sidebar className="z-50">
        <SidebarHeader className="border-b border-sidebar-border">
          <div className="flex items-center gap-2 px-2 py-2">
            <Logo className="size-4" />
            PULSE
          </div>
        </SidebarHeader>
        <SidebarContent className="p-2">
          <SidebarMenu>
            {allNavigation.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  isActive={location.pathname === item.url}
                  tooltip={item.title}
                  // className="data-[active=true]:bg-lime-400 data-[active=true]:text-black"
                >
                  <Link to={item.url}>
                    <item.icon className="size-4" />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>

        <SidebarFooter>
          {/* User Profile */}
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Profile" size="lg">
                <Avatar className="size-8">
                  <AvatarImage src="" />
                  <AvatarFallback>
                    {user?.email?.charAt(0).toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  {/* <span className="truncate font-medium">
                    {user?.userType?.charAt(0).toUpperCase() +
                      user?.userType?.slice(1) || 'User'}
                  </span> */}
                  <span className="truncate text-xs text-muted-foreground">
                    {user?.email}
                  </span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Sign out"
                onClick={() => signOut()}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <LogOut className="size-4" />
                <span>Sign out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <div className="ml-auto">
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
              {isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
              <span className="sr-only">Toggle theme</span>
            </Button>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4">{children}</div>
      </SidebarInset>
      <Toaster />
    </SidebarProvider>
  );
}
