
"use client"

import { useState, useEffect, useTransition, useMemo } from 'react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { MoreHorizontal, PlusCircle, Edit, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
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
import { getNotifications } from '@/app/notifications/actions';
import type { Notification } from '@/app/notifications/types';
import Link from 'next/link';
import { getAnnouncements, deleteAnnouncement } from '@/app/announcements/actions';
import type { Announcement } from '@/app/announcements/types';
import { AnnouncementForm, type AnnouncementFormValues } from './announcement-form';
import { addAnnouncement, updateAnnouncement } from '@/app/announcements/actions';
import { DeleteConfirmationDialog } from '@/app/products/delete-dialog';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const { setTheme, theme } = useTheme();
  const { toast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [logoUrl, setLogoUrl] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [announcements, setAnnouncementsList] = useState<Announcement[]>([]);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [announcementToDelete, setAnnouncementToDelete] = useState<Announcement | null>(null);

  const [announcementsCurrentPage, setAnnouncementsCurrentPage] = useState(1);
  const [announcementsItemsPerPage, setAnnouncementsItemsPerPage] = useState(10);
  const [usersCurrentPage, setUsersCurrentPage] = useState(1);
  const [usersItemsPerPage, setUsersItemsPerPage] = useState(10);
  const [notificationsCurrentPage, setNotificationsCurrentPage] = useState(1);
  const [notificationsItemsPerPage, setNotificationsItemsPerPage] = useState(10);


  const fetchAnnouncements = async () => {
    const fetchedAnnouncements = await getAnnouncements();
    setAnnouncementsList(fetchedAnnouncements);
  };
  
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
    fetchAnnouncements();
  }, []);

  const handleSaveLogo = () => {
    localStorage.setItem('logoUrl', logoUrl);
    window.dispatchEvent(new Event('logoChanged'));
    toast({
      title: "Logo 已保存",
      description: "新的 Logo 将会显示在左上角。",
    });
  };

  const handleOpenForm = (announcement: Announcement | null = null) => {
    setSelectedAnnouncement(announcement);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (values: AnnouncementFormValues) => {
    setIsSubmitting(true);
    try {
      const result = selectedAnnouncement
        ? await updateAnnouncement(selectedAnnouncement.id, values)
        : await addAnnouncement(values);

      if (result.success) {
        toast({
          title: selectedAnnouncement ? "公告已更新" : "公告已添加",
          description: `公告 "${values.title}" 已成功保存。`,
        });
        setIsFormOpen(false);
        fetchAnnouncements(); // Refresh the list
        startTransition(() => router.refresh()); // Re-render dashboard
      } else {
        throw new Error(result.error || '操作失败');
      }
    } catch (error: any) {
      toast({
        title: "操作失败",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenDeleteDialog = (announcement: Announcement) => {
    setAnnouncementToDelete(announcement);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!announcementToDelete) return;
    setIsSubmitting(true);
    try {
      const result = await deleteAnnouncement(announcementToDelete.id);
      if (result.success) {
        toast({
          title: "公告已删除",
        });
        setIsDeleteDialogOpen(false);
        fetchAnnouncements();
        startTransition(() => router.refresh());
      } else {
        throw new Error(result.error || '删除失败');
      }
    } catch (error: any) {
      toast({
        title: "删除失败",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
      setAnnouncementToDelete(null);
    }
  };

  const paginatedAnnouncements = useMemo(() => {
    const startIndex = (announcementsCurrentPage - 1) * announcementsItemsPerPage;
    return announcements.slice(startIndex, startIndex + announcementsItemsPerPage);
  }, [announcements, announcementsCurrentPage, announcementsItemsPerPage]);
  const totalAnnouncementsPages = useMemo(() => Math.ceil(announcements.length / announcementsItemsPerPage), [announcements, announcementsItemsPerPage]);

  const paginatedUsers = useMemo(() => {
    const startIndex = (usersCurrentPage - 1) * usersItemsPerPage;
    return users.slice(startIndex, startIndex + usersItemsPerPage);
  }, [users, usersCurrentPage, usersItemsPerPage]);
  const totalUsersPages = useMemo(() => Math.ceil(users.length / usersItemsPerPage), [users, usersItemsPerPage]);
  
  const paginatedNotifications = useMemo(() => {
    const startIndex = (notificationsCurrentPage - 1) * notificationsItemsPerPage;
    return notifications.slice(startIndex, startIndex + notificationsItemsPerPage);
  }, [notifications, notificationsCurrentPage, notificationsItemsPerPage]);
  const totalNotificationsPages = useMemo(() => Math.ceil(notifications.length / notificationsItemsPerPage), [notifications, notificationsItemsPerPage]);


  return (
    <>
      <AnnouncementForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleFormSubmit}
        announcement={selectedAnnouncement}
        isSubmitting={isSubmitting || isPending}
      />
       <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        productName={`公告 "${announcementToDelete?.title || ''}"`}
      />
      <Tabs defaultValue="profile" className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">设置</h1>
          <p className="text-muted-foreground">管理您的账户和应用设置。</p>
        </div>
        <TabsList>
          <TabsTrigger value="profile">个人资料</TabsTrigger>
          <TabsTrigger value="appearance">外观</TabsTrigger>
          <TabsTrigger value="announcements">公告管理</TabsTrigger>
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
        <TabsContent value="announcements">
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle>公告管理</CardTitle>
                    <CardDescription>
                      创建、编辑和删除将在仪表盘上显示的公告。
                    </CardDescription>
                  </div>
                  <Button onClick={() => handleOpenForm()}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    新增公告
                  </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>标题</TableHead>
                    <TableHead>内容</TableHead>
                    <TableHead>
                      <span className="sr-only">操作</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedAnnouncements.map((announcement) => (
                    <TableRow key={announcement.id}>
                      <TableCell className="font-medium">{announcement.title}</TableCell>
                      <TableCell className="max-w-sm truncate">{announcement.content}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button aria-haspopup="true" size="icon" variant="ghost">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">切换菜单</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleOpenForm(announcement)}>
                              <Edit className="mr-2 h-4 w-4" />
                              编辑
                            </DropdownMenuItem>
                             <DropdownMenuItem onClick={() => handleOpenDeleteDialog(announcement)} className="text-destructive focus:text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
                                删除
                              </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex items-center justify-between pt-4">
                <div className="text-sm text-muted-foreground">
                  第 {announcementsCurrentPage} 页，共 {totalAnnouncementsPages} 页
                </div>
                <div className="flex items-center gap-2">
                    <Select
                        value={announcementsItemsPerPage.toString()}
                        onValueChange={(value) => setAnnouncementsItemsPerPage(Number(value))}
                        >
                        <SelectTrigger className="w-28">
                            <SelectValue placeholder="每页显示" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="10">每页10条</SelectItem>
                            <SelectItem value="20">每页20条</SelectItem>
                            <SelectItem value="50">每页50条</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setAnnouncementsCurrentPage((prev) => Math.max(prev - 1, 1))}
                        disabled={announcementsCurrentPage === 1}
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() =>
                        setAnnouncementsCurrentPage((prev) => Math.min(prev + 1, totalAnnouncementsPages))
                        }
                        disabled={announcementsCurrentPage === totalAnnouncementsPages}
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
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
                  {paginatedUsers.map((user) => (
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
              <div className="flex items-center justify-between pt-4">
                <div className="text-sm text-muted-foreground">
                  第 {usersCurrentPage} 页，共 {totalUsersPages} 页
                </div>
                <div className="flex items-center gap-2">
                    <Select
                        value={usersItemsPerPage.toString()}
                        onValueChange={(value) => setUsersItemsPerPage(Number(value))}
                        >
                        <SelectTrigger className="w-28">
                            <SelectValue placeholder="每页显示" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="10">每页10条</SelectItem>
                            <SelectItem value="20">每页20条</SelectItem>
                            <SelectItem value="50">每页50条</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setUsersCurrentPage((prev) => Math.max(prev - 1, 1))}
                        disabled={usersCurrentPage === 1}
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() =>
                        setUsersCurrentPage((prev) => Math.min(prev + 1, totalUsersPages))
                        }
                        disabled={usersCurrentPage === totalUsersPages}
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
              </div>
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
                    {paginatedNotifications.map((notification) => (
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
                  <div className="flex items-center justify-between pt-4">
                    <div className="text-sm text-muted-foreground">
                      第 {notificationsCurrentPage} 页，共 {totalNotificationsPages} 页
                    </div>
                    <div className="flex items-center gap-2">
                        <Select
                            value={notificationsItemsPerPage.toString()}
                            onValueChange={(value) => setNotificationsItemsPerPage(Number(value))}
                            >
                            <SelectTrigger className="w-28">
                                <SelectValue placeholder="每页显示" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="10">每页10条</SelectItem>
                                <SelectItem value="20">每页20条</SelectItem>
                                <SelectItem value="50">每页50条</SelectItem>
                            </SelectContent>
                        </Select>
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => setNotificationsCurrentPage((prev) => Math.max(prev - 1, 1))}
                            disabled={notificationsCurrentPage === 1}
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() =>
                            setNotificationsCurrentPage((prev) => Math.min(prev + 1, totalNotificationsPages))
                            }
                            disabled={notificationsCurrentPage === totalNotificationsPages}
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                  </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
