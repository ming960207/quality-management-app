import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  FileText,
  Lightbulb,
  BotMessageSquare,
  Settings,
  Bell,
  User,
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Icons } from '@/components/icons';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { notifications } from '@/lib/placeholder-data';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export const metadata: Metadata = {
  title: 'Q-Flow - Quality Engineering Hub',
  description:
    'A personal work website for a Quality Assurance Engineer to boost efficiency, knowledge management, and collaboration.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Source+Code+Pro:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
        <SidebarProvider>
          <Sidebar collapsible="icon">
            <SidebarHeader>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="h-10 w-10 text-primary">
                  <Icons.logo className="h-6 w-6" />
                </Button>
                <h1 className="text-lg font-semibold tracking-tighter">Q-Flow</h1>
              </div>
            </SidebarHeader>
            <SidebarContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild tooltip="Dashboard">
                    <Link href="/">
                      <LayoutDashboard />
                      <span>Dashboard</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild tooltip="Document Central">
                    <Link href="/documents">
                      <FileText />
                      <span>Document Central</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild tooltip="Solution Library">
                    <Link href="/solutions">
                      <Lightbulb />
                      <span>Solution Library</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild tooltip="AI Report Assistant">
                    <Link href="/reporter">
                      <BotMessageSquare />
                      <span>AI Report Assistant</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarContent>
            <SidebarFooter>
              <Separator className="my-1" />
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild tooltip="Settings">
                    <Link href="/settings">
                      <Settings />
                      <span>Settings</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <Avatar className="h-8 w-8">
                      <AvatarImage
                        src="https://placehold.co/100x100.png"
                        alt="User Avatar"
                        data-ai-hint="profile picture"
                      />
                      <AvatarFallback>MP</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-semibold">Mingchang Peng</span>
                      <span className="text-xs text-sidebar-foreground/70">
                        QA Engineer
                      </span>
                    </div>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarFooter>
          </Sidebar>
          <SidebarInset>
            <header className="sticky top-0 z-10 flex h-16 items-center justify-end gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:px-6">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    <Badge variant="destructive" className="absolute -right-1 -top-1 h-4 min-w-4 justify-center p-0.5 text-xs">
                      {notifications.filter((n) => !n.read).length}
                    </Badge>
                    <span className="sr-only">Notifications</span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0">
                  <div className="p-4">
                    <h4 className="font-medium">Notifications</h4>
                  </div>
                  <Separator />
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.map((notification) => (
                      <div key={notification.id} className="flex items-start gap-3 p-4 hover:bg-muted/50">
                        {!notification.read && <div className="mt-1 h-2 w-2 rounded-full bg-primary" />}
                        <div className={notification.read ? 'ml-5' : ''}>
                          <p className="text-sm font-medium">{notification.title}</p>
                          <p className="text-xs text-muted-foreground">{notification.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                   <Separator />
                  <div className="p-2 text-center">
                     <Button variant="link" size="sm" asChild>
                       <Link href="/settings#notifications">View all</Link>
                     </Button>
                  </div>
                </PopoverContent>
              </Popover>
              <Button variant="outline" size="icon" asChild>
                 <Link href="/settings">
                    <User className="h-5 w-5" />
                    <span className="sr-only">User Profile</span>
                 </Link>
              </Button>
            </header>
            <main className="flex-1 p-4 sm:p-6">{children}</main>
          </SidebarInset>
        </SidebarProvider>
        <Toaster />
      </body>
    </html>
  );
}
