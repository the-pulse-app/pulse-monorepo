import { useEffect, useState } from 'react';
import { AuthForm } from '@/components/auth/LoginForm';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import {
  Activity,
  BarChart3,
  Calendar,
  Users,
  ArrowRight,
  Star,
  X,
} from 'lucide-react';

import DotGrid from '@/components/DotGrid';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from '@tanstack/react-router';

export default function LandingPage() {
  const [showAuth, setShowAuth] = useState(false);
  const navigator = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      navigator({ to: '/' });
    }
  }, [user]);

  return (
    <div className="min-h-screen relative overflow-hidden bg-background text-foreground dark">
      <div className="absolute inset-0 w-full bottom-0 h-full pointer-events-none hidden sm:block">
        <DotGrid
          dotSize={5}
          gap={15}
          proximity={120}
          shockRadius={250}
          shockStrength={5}
          resistance={750}
          returnDuration={1.5}
          baseColor="#271e37"
          activeColor="#F26922"
        />
      </div>
      {/* Auth Dialog */}
      <Dialog open={showAuth} onOpenChange={setShowAuth}>
        <DialogContent className="max-w-md p-0 border-0 bg-transparent shadow-none dark">
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowAuth(false)}
              className="absolute -top-12 -right-0 text-foreground hover:bg-accent z-50"
            >
              <X className="h-4 w-4" />
            </Button>
            <AuthForm />
          </div>
        </DialogContent>
      </Dialog>

      {/* Header */}
      <header className="relative z-10 flex justify-between items-center p-6 max-w-7xl mx-auto">
        <div className="flex items-center space-x-2">
          <Activity className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold text-foreground">Pulse</span>
        </div>
        <div className="space-x-4">
          <Button variant="ghost" onClick={() => setShowAuth(true)}>
            Iniciar sesión
          </Button>
          <Button onClick={() => setShowAuth(true)}>Comenzar</Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32">
        <div className="text-center">
          <h1 className="text-5xl md:text-7xl font-bold text-foreground mb-6 leading-tight">
            Gestiona Actividades
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-chart-1">
              Como un Pro
            </span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
            El dashboard definitivo para organizar, rastrear y optimizar tus
            aventuras al aire libre y eventos. Desde senderismo hasta escalada,
            gestiona todo en un solo lugar.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => setShowAuth(true)}
              className="text-lg px-8 py-4"
            >
              Comienza tu aventura
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => setShowAuth(true)}
              className="text-lg px-8 py-4"
            >
              Acceder al dashboard
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pb-32">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4">
            <Star className="h-3 w-3 mr-1" />
            Características
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Todo lo que necesitas para gestionar actividades
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Desde la planificación hasta la ejecución, Pulse proporciona todas
            las herramientas que necesitas para realizar aventuras exitosas al
            aire libre.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="text-center hover:shadow-lg transition-shadow duration-300 border-border bg-card/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Activity className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-lg">Gestión de Actividades</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-sm">
                Crea, programa y gestiona actividades al aire libre con
                facilidad. Rastrea todo desde senderismo hasta aventuras de
                escalada.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-lg transition-shadow duration-300 border-border bg-card/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-lg">Gestión de Usuarios</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-sm">
                Gestiona organizadores, embajadores y clientes. Maneja roles y
                permisos con controles de acceso avanzados.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-lg transition-shadow duration-300 border-border bg-card/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-lg">Programación de Eventos</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-sm">
                Programación inteligente con detección de conflictos. Gestiona
                reservas, disponibilidad y planificación de capacidad sin
                esfuerzo.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-lg transition-shadow duration-300 border-border bg-card/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-lg">Análisis e Informes</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-sm">
                Información profunda sobre tus actividades. Rastrea rendimiento,
                ingresos y participación de clientes con análisis detallados.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 pb-20">
        <Card className="text-center border-0 bg-gradient-to-r from-primary to-chart-1 text-primary-foreground shadow-2xl">
          <CardHeader className="pb-6">
            <CardTitle className="text-3xl font-bold mb-4">
              ¿Listo para comenzar?
            </CardTitle>
            <CardDescription className="text-lg text-primary-foreground/90">
              Únete a miles de organizadores que confían en Pulse para gestionar
              sus aventuras al aire libre y crear experiencias inolvidables.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => setShowAuth(true)}
              className="text-lg px-8 py-4 hover:scale-105 transition-transform"
            >
              Crea tu cuenta
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border bg-card/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Activity className="h-6 w-6 text-primary" />
              <span className="text-lg font-semibold text-foreground">
                Pulse
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 Pulse. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
