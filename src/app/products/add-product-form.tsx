
"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PlusCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
// import { addProduct } from './actions';

const productSchema = z.object({
  name: z.string().min(1, '产品名称不能为空'),
  series: z.string().min(1, '系列不能为空'),
  inventory: z.coerce.number().min(0, '库存不能为负数'),
  bomStatus: z.enum(['待审核', '设计中', '已审核']),
  processStatus: z.enum(['草稿', '已发布']),
  materialCode: z.string().optional(),
  image: z.any().optional(),
  attachment: z.any().optional(),
  bom: z.any().optional(),
});

type ProductFormValues = z.infer<typeof productSchema>;

export default function AddProductForm() {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      series: '',
      inventory: 0,
      bomStatus: '待审核',
      processStatus: '草稿',
      materialCode: '',
    },
  });

  const onSubmit = async (data: ProductFormValues) => {
    setIsSubmitting(true);
    try {
      // const formData = new FormData();
      // Object.entries(data).forEach(([key, value]) => {
      //   if (value instanceof FileList) {
      //     if (value.length > 0) {
      //       formData.append(key, value[0]);
      //     }
      //   } else if (value !== undefined && value !== null) {
      //     formData.append(key, String(value));
      //   }
      // });
      
      // await addProduct(formData);
      
      toast({
        title: '功能正在开发中',
        description: `该功能暂未连接到数据库。`,
      });
      // form.reset();
      // setOpen(false);
    } catch (error) {
       console.error(error);
      toast({
        variant: 'destructive',
        title: '添加失败',
        description: '这是一个演示错误。',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          新产品
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>添加新产品</DialogTitle>
          <DialogDescription>
            填写以下信息以创建新产品，并上传相关文件。
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
             <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>产品名称</FormLabel>
                  <FormControl>
                    <Input placeholder="例如：X-45型传感器" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="materialCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>物料编码</FormLabel>
                  <FormControl>
                    <Input placeholder="例如：ELC-00123" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="series"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>系列</FormLabel>
                  <FormControl>
                    <Input placeholder="例如：传感器系列" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="inventory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>库存</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="image"
              render={({ field: { onChange, value, ...rest } }) => (
                <FormItem>
                  <FormLabel>产品图片</FormLabel>
                  <FormControl>
                    <Input type="file" accept="image/*" onChange={(e) => onChange(e.target.files)} {...rest} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="attachment"
              render={({ field: { onChange, value, ...rest } }) => (
                <FormItem>
                  <FormLabel>附件</FormLabel>
                  <FormControl>
                    <Input type="file" onChange={(e) => onChange(e.target.files)} {...rest} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="bom"
              render={({ field: { onChange, value, ...rest } }) => (
                <FormItem>
                  <FormLabel>BOM 清单 (Excel)</FormLabel>
                  <FormControl>
                    <Input type="file" accept=".xls,.xlsx" onChange={(e) => onChange(e.target.files)} {...rest} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="bomStatus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>BOM状态</FormLabel>
                   <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="选择BOM状态" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="待审核">待审核</SelectItem>
                      <SelectItem value="设计中">设计中</SelectItem>
                      <SelectItem value="已审核">已审核</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="processStatus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>工艺状态</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="选择工艺状态" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="草稿">草稿</SelectItem>
                      <SelectItem value="已发布">已发布</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSubmitting ? '保存中...' : '保存产品'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
