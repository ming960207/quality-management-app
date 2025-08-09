
"use client";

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
  ClipboardCheck,
  Package,
  ListTodo,
  FileBadge,
  CalendarCheck,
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
import { ThemeProvider } from '@/components/theme-provider';
import React, { useState, useEffect } from 'react';
import Image from 'next/image';


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  useEffect(() => {
    const storedLogoUrl = localStorage.getItem('logoUrl');
    if (storedLogoUrl) {
      setLogoUrl(storedLogoUrl);
    }
    
    const handleStorageChange = () => {
      const newLogoUrl = localStorage.getItem('logoUrl');
      setLogoUrl(newLogoUrl);
    };

    window.addEventListener('storage', handleStorageChange);
    // Listen for custom event
    window.addEventListener('logoChanged', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('logoChanged', handleStorageChange);
    };
  }, []);

  // Metadata can't be in a client component, but we can manage the title dynamically if needed.
  // For now, we'll keep the static metadata approach and just handle the dynamic parts.
  // We'll set the title via useEffect to avoid conflicts.
  useEffect(() => {
    document.title = '理工光科质量工作台';
  }, []);

  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Source+Code+Pro:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <SidebarProvider>
            <Sidebar collapsible="icon">
              <SidebarHeader>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" className="h-10 w-10">
                    {logoUrl ? (
                      <Image src={logoUrl} alt="App Logo" width={24} height={24} className="rounded-sm object-contain" />
                    ) : (
                      <Icons.logo className="h-6 w-6 text-primary" />
                    )}
                  </Button>
                  <h1 className="text-lg font-semibold tracking-tighter">理工光科质量工作台</h1>
                </div>
              </SidebarHeader>
              <SidebarContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="仪表盘">
                      <Link href="/">
                        <LayoutDashboard />
                        <span>仪表盘</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="质量问题台账">
                      <Link href="/quality-issues">
                        <ClipboardCheck />
                        <span>质量问题台账</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                   <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="送检认证台账">
                      <Link href="/certifications">
                        <FileBadge />
                        <span>送检认证台账</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="解决方案台账">
                      <Link href="/solutions">
                        <Lightbulb />
                        <span>解决方案台账</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                   <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="产品管理">
                      <Link href="/products">
                        <Package />
                        <span>产品管理</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="生产计划">
                      <Link href="/production-plan">
                        <CalendarCheck />
                        <span>生产计划</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="任务工单">
                      <Link href="/work-orders">
                        <ListTodo />
                        <span>任务工单</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="文档中心">
                      <Link href="/documents">
                        <FileText />
                        <span>文档中心</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="AI助手">
                      <Link href="/reporter">
                        <BotMessageSquare />
                        <span>AI助手</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarContent>
              <SidebarFooter>
                <Separator className="my-1" />
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="设置">
                      <Link href="/settings">
                        <Settings />
                        <span>设置</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton>
                      <Avatar className="h-8 w-8">
                        <AvatarImage
                          src="https://placehold.co/100x100.png"
                          alt="用户头像"
                          data-ai-hint="profile picture"
                        />
                        <AvatarFallback>MP</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col text-left">
                        <span className="text-sm font-semibold">Mingchang Peng</span>
                        <span className="text-xs text-sidebar-foreground/70">
                          质量保证工程师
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
                      <span className="sr-only">通知</span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80 p-0">
                    <div className="p-4">
                      <h4 className="font-medium">通知</h4>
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
                         <Link href="/settings#notifications">查看全部</Link>
                       </Button>
                    </div>
                  </PopoverContent>
                </Popover>
                <Button variant="outline" size="icon" asChild>
                   <Link href="/settings">
                      <User className="h-5 w-5" />
                      <span className="sr-only">用户资料</span>
                   </Link>
                </Button>
              </header>
              <main className="flex-1 p-4 sm:p-6">{children}</main>
            </SidebarInset>
          </SidebarProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );

    



    

    