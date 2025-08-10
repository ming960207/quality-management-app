
"use client"

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { users } from '@/lib/placeholder-data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { useTheme } from "next-themes";
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { getNotifications, type Notification } from '@/app/notifications/actions';
import Link from 'next/link';

export default function SettingsPage() {
  const { setTheme, theme } = useTheme();
  const { toast } = useToast();
  const [logoUrl, setLogoUrl] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const storedLogoUrl = localStorage.getItem('logoUrl');
    if (storedLogoUrl) {
      setLogoUrl(storedLogoUrl);
    }
     const fetchNotifications = async () => {
        const fetchedNotifications = await getNotifications();
        setNotifications(fetchedNotifications);
    };
    fetchNotifications();
  }, []);

  const handleSaveLogo = () => {
    localStorage.setItem('logoUrl', logoUrl);
    // Dispatch a custom event to notify other components like the layout
    window.dispatchEvent(new Event('logoChanged'));
    toast({
      title: "Logo 已保存",
      description: "新的 Logo 将会显示在左上角。",
    });
  };

  return (
    <Tabs defaultValue="profile" className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">设置</h1>
        <p className="text-muted-foreground">管理您的账户和应用设置。</p>
      </div>
      <TabsList>
        <TabsTrigger value="profile">个人资料</TabsTrigger>
        <TabsTrigger value="appearance">外观</TabsTrigger>
        <TabsTrigger value="users">用户</TabsTrigger>
        <TabsTrigger value="notifications">通知</TabsTrigger>
      </TabsList>
      <TabsContent value="profile">
        <Card>
          <CardHeader>
            <CardTitle>个人资料</CardTitle>
            <CardDescription>
              更新您的个人信息和密码。
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">全名</Label>
                <Input id="name" defaultValue="Mingchang Peng" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">电子邮件</Label>
                <Input id="email" type="email" defaultValue="m.peng@qflow.dev" />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
               <div className="space-y-2">
                <Label htmlFor="current-password">当前密码</Label>
                <Input id="current-password" type="password" />
              </div>
               <div className="space-y-2">
                <Label htmlFor="new-password">新密码</Label>
                <Input id="new-password" type="password" />
              </div>
            </div>
          </CardContent>
          <CardContent className="border-t pt-6">
            <Button>保存更改</Button>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="appearance">
        <Card>
          <CardHeader>
            <CardTitle>外观</CardTitle>
            <CardDescription>
              自定义应用的外观。选择一个主题或提供一个 Logo URL。
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label className="font-medium">主题</Label>
              <RadioGroup
                defaultValue={theme}
                onValueChange={setTheme}
                className="mt-2 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4"
              >
                <Label className="relative cursor-pointer rounded-lg border p-4">
                  <RadioGroupItem value="light" id="light" className="peer sr-only" />
                  <span className="flex items-center justify-between">
                    <span>亮色</span>
                    <div className="flex -space-x-2 overflow-hidden">
                      <div className="inline-block h-6 w-6 rounded-full border-2 border-white bg-slate-200" />
                      <div className="inline-block h-6 w-6 rounded-full border-2 border-white bg-slate-400" />
                      <div className="inline-block h-6 w-6 rounded-full border-2 border-white bg-slate-600" />
                    </div>
                  </span>
                </Label>
                 <Label className="relative cursor-pointer rounded-lg border p-4">
                  <RadioGroupItem value="dark" id="dark" className="peer sr-only" />
                  <span className="flex items-center justify-between">
                    <span>暗色</span>
                     <div className="flex -space-x-2 overflow-hidden">
                      <div className="inline-block h-6 w-6 rounded-full border-2 border-slate-900 bg-slate-500" />
                      <div className="inline-block h-6 w-6 rounded-full border-2 border-slate-900 bg-slate-700" />
                      <div className="inline-block h-6 w-6 rounded-full border-2 border-slate-900 bg-slate-900" />
                    </div>
                  </span>
                </Label>
                <Label className="relative cursor-pointer rounded-lg border p-4">
                  <RadioGroupItem value="stone" id="stone" className="peer sr-only" />
                   <span className="flex items-center justify-between">
                    <span>石色</span>
                    <div className="flex -space-x-2 overflow-hidden">
                      <div className="inline-block h-6 w-6 rounded-full border-2 border-white bg-stone-200" />
                      <div className="inline-block h-6 w-6 rounded-full border-2 border-white bg-stone-400" />
                      <div className="inline-block h-6 w-6 rounded-full border-2 border-white bg-stone-600" />
                    </div>
                  </span>
                </Label>
              </RadioGroup>
            </div>
            <Separator />
            <div className="space-y-2">
              <Label htmlFor="logo-url" className="font-medium">Logo URL</Label>
              <p className="text-xs text-muted-foreground">
                输入一个公开可访问的图片 URL 作为应用的 Logo。
              </p>
              <div className="flex items-center gap-2">
                <Input 
                  id="logo-url" 
                  placeholder="https://example.com/logo.png" 
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                />
                <Button onClick={handleSaveLogo}>保存</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="users">
        <Card>
          <CardHeader>
             <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>用户管理</CardTitle>
                  <CardDescription>
                    管理团队成员及其角色。
                  </CardDescription>
                </div>
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  邀请用户
                </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>用户</TableHead>
                  <TableHead>角色</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>
                    <span className="sr-only">操作</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={user.avatar} data-ai-hint="profile photo"/>
                          <AvatarFallback>
                            {user.name.split(' ').map((n) => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p>{user.name}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.role === '管理员' ? 'destructive' : 'secondary'}>{user.role}</Badge>
                    </TableCell>
                    <TableCell>{user.status}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button aria-haspopup="true" size="icon" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">切换菜单</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>编辑角色</DropdownMenuItem>
                          <DropdownMenuItem>停用</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="notifications" id="notifications">
        <Card>
          <CardHeader>
            <CardTitle>通知</CardTitle>
            <CardDescription>
              管理您的通知首选项并查看历史记录。
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <h3 className="font-medium">邮件通知</h3>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <p className="text-sm">新任务分配</p>
                <Switch defaultChecked/>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <p className="text-sm">问题状态更新</p>
                <Switch defaultChecked/>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <p className="text-sm">每周报告摘要</p>
                <Switch />
              </div>
            </div>
             <Separator />
             <div className="space-y-4">
               <h3 className="font-medium">通知历史</h3>
                <div className="space-y-2">
                  {notifications.map((notification) => (
                    <Link key={notification.id} href={notification.href} className="block rounded-lg border p-3 hover:bg-muted/50">
                        <div className="flex items-start gap-3">
                        <div className={`mt-1 h-2 w-2 rounded-full ${notification.read ? 'bg-transparent' : 'bg-primary'}`} />
                        <div>
                            <p className="text-sm font-medium">{notification.title}</p>
                            <p className="text-xs text-muted-foreground">{notification.description}</p>
                        </div>
                        </div>
                    </Link>
                  ))}
                </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}

    