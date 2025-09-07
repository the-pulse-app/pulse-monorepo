import { useState } from 'react';
import { AnimatedBackground } from '@/components/ui/animated-background';
import { LoginForm } from '@/components/auth/LoginForm';
import { SignUpForm } from '@/components/auth/SignUpForm';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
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

export default function LandingPage() {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [showAuth, setShowAuth] = useState(false);

  const toggleAuthMode = () => {
    setAuthMode(authMode === 'login' ? 'signup' : 'login');
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-background text-foreground">
      {/* Auth Dialog */}
      <Dialog open={showAuth} onOpenChange={setShowAuth}>
        <DialogContent className="max-w-md p-0 border-0 bg-transparent shadow-none">
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowAuth(false)}
              className="absolute -top-12 -right-0 text-white hover:bg-white/10 z-50"
            >
              <X className="h-4 w-4" />
            </Button>
            {authMode === 'login' ? (
              <LoginForm onToggleMode={toggleAuthMode} />
            ) : (
              <SignUpForm onToggleMode={toggleAuthMode} />
            )}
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
          <Button
            variant="ghost"
            onClick={() => {
              setAuthMode('login');
              setShowAuth(true);
            }}
          >
            Sign in
          </Button>
          <Button
            onClick={() => {
              setAuthMode('signup');
              setShowAuth(true);
            }}
          >
            Get started
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32">
        <div className="text-center">
          <h1 className="text-5xl md:text-7xl font-bold text-foreground mb-6 leading-tight">
            Manage Activities
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600">
              Like a Pro
            </span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
            The ultimate dashboard for organizing, tracking, and optimizing your
            outdoor adventures and events. From hiking to rock climbing, manage
            everything in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => {
                setAuthMode('signup');
                setShowAuth(true);
              }}
              className="text-lg px-8 py-4"
            >
              Start your journey
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => {
                setAuthMode('login');
                setShowAuth(true);
              }}
              className="text-lg px-8 py-4"
            >
              Sign in to dashboard
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pb-32">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4">
            <Star className="h-3 w-3 mr-1" />
            Features
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Everything you need to manage activities
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            From planning to execution, Pulse provides all the tools you need to
            run successful outdoor adventures.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="text-center hover:shadow-lg transition-shadow duration-300 border border-border bg-card/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Activity className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-lg">Activity Management</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-sm">
                Create, schedule, and manage outdoor activities with ease. Track
                everything from hiking to climbing adventures.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-lg transition-shadow duration-300 border border-border bg-card/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-lg">User Management</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-sm">
                Manage organizers, ambassadors, and customers. Handle roles and
                permissions with advanced access controls.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-lg transition-shadow duration-300 border border-border bg-card/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-lg">Event Scheduling</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-sm">
                Smart scheduling with conflict detection. Manage bookings,
                availability, and capacity planning effortlessly.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-lg transition-shadow duration-300 border border-border bg-card/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-lg">Analytics & Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-sm">
                Deep insights into your activities. Track performance, revenue,
                and customer engagement with detailed analytics.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 pb-20">
        <Card className="text-center border-0 bg-gradient-to-r from-primary to-purple-600 text-white shadow-2xl">
          <CardHeader className="pb-6">
            <CardTitle className="text-3xl font-bold mb-4">
              Ready to get started?
            </CardTitle>
            <CardDescription className="text-lg text-white/90">
              Join thousands of organizers who trust Pulse to manage their
              outdoor adventures and create unforgettable experiences.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => {
                setAuthMode('signup');
                setShowAuth(true);
              }}
              className="text-lg px-8 py-4 hover:scale-105 transition-transform"
            >
              Create your account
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
              © 2024 Pulse. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
