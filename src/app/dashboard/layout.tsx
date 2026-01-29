
'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BrainCircuit,
  Crown,
  Dumbbell,
  LayoutGrid,
  Library,
  LogOut,
  Newspaper,
  Settings,
  ShieldCheck,
  Sparkles,
  SpellCheck,
  Target,
  User,
  Youtube,
  Menu,
  Loader2,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { Toaster } from '@/components/ui/toaster';
import { BannerAd } from '@/components/banner-ad';
import { WhatsAppSupport } from '@/components/whatsapp-support';
import { AuthProvider, useAuth } from '@/hooks/use-auth';

const menuItems = [
  { href: '/dashboard', icon: LayoutGrid, label: 'Home' },
  { href: '/dashboard/profile', icon: User, label: 'Profile' },
  { href: '/dashboard/doubts', icon: Sparkles, label: 'AI Doubt Solver' },
  { href: '/dashboard/library', icon: Library, label: 'PDF Library' },
  { href: '/dashboard/practice', icon: Dumbbell, label: 'Practice Zone' },
  { href: '/dashboard/quizzes', icon: BrainCircuit, label: 'Quiz Zone' },
  { href: '/dashboard/videos', icon: Youtube, label: 'Video Lectures' },
  { href: '/dashboard/newspaper', icon: Newspaper, label: 'Daily Newspaper' },
  { href: '/dashboard/vocabulary', icon: SpellCheck, label: 'Vocabulary Builder' },
  { href: '/dashboard/tracker', icon: Target, label: 'Target Tracker' },
];

const adminMenuItem = { href: '/admin', icon: ShieldCheck, label: 'Admin Panel' };


function DashboardLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout, isAdmin } = useAuth();
  const [open, setOpen] = React.useState(false);

  const currentMenuItems = isAdmin ? [...menuItems, adminMenuItem] : menuItems;


  React.useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  // Exclude layout for specific pages
  if (pathname.startsWith('/dashboard/quiz/session') || pathname.startsWith('/dashboard/quiz/result')) {
    return (
        <>
            {children}
            <Toaster />
        </>
    );
  }

  return (
    <div className="min-h-screen w-full flex">
      <aside className="hidden md:flex flex-col w-64 border-r bg-muted/40">
        <div className="flex h-16 items-center px-6 border-b">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
            <Logo className="h-8 w-8 text-primary" />
            <span>SSC Masters</span>
          </Link>
        </div>
        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="grid items-start px-4 text-sm font-medium">
            {currentMenuItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                    { 'bg-muted text-primary': pathname === item.href }
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto p-4">
            <Button asChild size="sm" className="w-full">
                <Link href="/dashboard/premium">
                    <Crown className="mr-2 h-4 w-4"/>
                    Go Premium
                </Link>
            </Button>
        </div>
      </aside>

      <div className="flex flex-col flex-1">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-6">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col">
                 <SheetHeader>
                    <SheetTitle>
                        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
                            <Logo className="h-8 w-8 text-primary" />
                            <span>SSC Masters</span>
                        </Link>
                    </SheetTitle>
                    <SheetDescription className="sr-only">Main navigation menu.</SheetDescription>
                 </SheetHeader>
              <nav className="grid gap-2 text-lg font-medium py-4">
                {currentMenuItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      'flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground',
                      { 'bg-muted text-foreground': pathname === item.href }
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
          <div className="flex-1" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                <Avatar>
                  <AvatarImage src={user.photoURL || `https://placehold.co/100x100.png?text=${user.displayName?.charAt(0)}`} alt={user.displayName || 'User'} />
                  <AvatarFallback>{user.displayName?.charAt(0) || 'U'}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <p>{user.displayName}</p>
                <p className="text-xs text-muted-foreground font-normal">
                  {user.email}
                </p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <Link href="/dashboard/profile">
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
              </Link>
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-muted/40">
          {children}
        </main>
        <footer className="p-4 sm:p-6 pt-0 bg-muted/40">
           <BannerAd />
        </footer>
      </div>
      <WhatsAppSupport />
      <Toaster />
    </div>
  );
}


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
        <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </AuthProvider>
  )
}
