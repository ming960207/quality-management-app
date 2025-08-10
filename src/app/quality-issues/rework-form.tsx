
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { CalendarIcon, Trash2, File as FileIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import type { Product } from '@/lib/placeholder-data';
import type { Rework } from './actions';
import { useEffect } from 'react';
import { Separator } from '@/components/ui/separator';

const attachmentSchema = z.object({
  name: z.string().min(1, '附件名称不能为空'),
  url: z.string().url('必须是一个有效的 URL'),
});

const formSchema = z.object({
  projectName: z.string().min(1, '项目名称不能为空'),
  productId: z.string().min(1, '必须选择一个产品'),
  quantity: z.coerce.number().int().positive('数量必须是正整数'),
  reworkDate: z.date({ required_error: '必须选择返修日期' }),
  attachments: z.array(attachmentSchema).optional(),
  attachmentFiles: z.any().optional(),
});

export type ReworkFormValues = z.infer<typeof formSchema>;

interface ReworkFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (values: ReworkFormValues) => void;
  rework: Rework | null;
  products: Product[];
  isSubmitting: boolean;
}

export function ReworkForm({
  isOpen,
  onOpenChange,
  onSubmit,
  rework,
  products,
  isSubmitting,
}: ReworkFormProps) {
  const form = useForm<ReworkFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      projectName: '',
      productId: '',
      quantity: 1,
      attachments: [],
    },
  });

   const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "attachments",
  });

  useEffect(() => {
    if (isOpen) {
      form.reset(); // Clear previous state
      if (rework) {
        form.reset({
          ...rework,
          reworkDate: new Date(rework.reworkDate),
          attachments: rework.attachments || [],
        });
      } else {
        form.reset({
          projectName: '',
          productId: '',
          quantity: 1,
          reworkDate: new Date(),
          attachments: [],
          attachmentFiles: undefined,
        });
      }
    }
  }, [rework, form, isOpen]);

  const isEditMode = !!rework;
  
  const handleRemoveAttachment = (index: number) => {
    remove(index);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? '编辑返修记录' : '新增返修记录'}
          </DialogTitle>
          <DialogDescription>
            {isEditMode ? '修改返修品统计的详细信息。' : '添加一个新的返修品记录。'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 pt-4"
          >
            <FormField
                control={form.control}
                name="projectName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>项目名称</FormLabel>
                    <FormControl>
                      <Input placeholder="例如: Z-99升级项目" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            <FormField
              control={form.control}
              name="productId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>产品</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="选择一个产品" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {products.map((product) => (
                        <SelectItem key={product.id} value={product.id}>
                          {product.name} ({product.model})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>数量</FormLabel>
                        <FormControl>
                        <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="reworkDate"
                    render={({ field }) => (
                    <FormItem className="flex flex-col">
                        <FormLabel>返修日期</FormLabel>
                        <Popover>
                        <PopoverTrigger asChild>
                            <FormControl>
                            <Button
                                variant={'outline'}
                                className={cn(
                                'pl-3 text-left font-normal',
                                !field.value && 'text-muted-foreground'
                                )}
                            >
                                {field.value ? (
                                format(field.value, 'PPP')
                                ) : (
                                <span>选择日期</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                            </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            initialFocus
                            />
                        </PopoverContent>
                        </Popover>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            </div>

            <Separator />
             <div className="space-y-4">
               <div>
                  <FormLabel>相关附件</FormLabel>
                  <p className="text-sm text-muted-foreground">
                    管理与此返修记录关联的文档。
                  </p>
               </div>
               {fields.length > 0 && (
                 <div className="space-y-2 rounded-md border p-2">
                    {fields.map((field, index) => (
                      <div key={field.id} className="flex items-center gap-2 p-1 bg-muted/50 rounded-md">
                        <FileIcon className="h-4 w-4 text-muted-foreground" />
                        <a href={field.url} target="_blank" rel="noopener noreferrer" className="flex-1 text-sm font-medium truncate hover:underline">
                            {field.name}
                        </a>
                        <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveAttachment(index)} className="h-6 w-6">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                 </div>
               )}
                <FormField
                    control={form.control}
                    name="attachmentFiles"
                    render={({ field }) => (
                        <FormItem>
                            <FormControl>
                                <Input 
                                 id="attachments-upload-rework"
                                 type="file" 
                                 multiple
                                 onChange={(e) => field.onChange(e.target.files)}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>


            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                取消
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? '保存中...' : '保存'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
