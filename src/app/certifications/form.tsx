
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
import type { Certification } from './actions';
import { useEffect } from 'react';
import { Separator } from '@/components/ui/separator';

const attachmentSchema = z.object({
  name: z.string().min(1, '附件名称不能为空'),
  url: z.string().url('必须是一个有效的 URL'),
});

const formSchema = z.object({
  productId: z.string().min(1, '必须选择一个产品'),
  certificationType: z.string().min(1, '认证类型不能为空'),
  issuingBody: z.string().min(1, '发证机构不能为空'),
  status: z.enum(['待提交', '进行中', '已完成']),
  applicationDate: z.date({ required_error: '必须选择申请日期' }),
  expectedCompletionDate: z.date({ required_error: '必须选择预计完成日期' }),
  attachments: z.array(attachmentSchema).optional(),
  attachmentFiles: z.any().optional(),
});

export type CertificationFormValues = z.infer<typeof formSchema>;

interface CertificationFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (values: CertificationFormValues) => void;
  certification: Certification | null;
  products: Product[];
  isSubmitting: boolean;
}

export function CertificationForm({
  isOpen,
  onOpenChange,
  onSubmit,
  certification,
  products,
  isSubmitting,
}: CertificationFormProps) {
  const form = useForm<CertificationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      productId: '',
      certificationType: '',
      issuingBody: '',
      status: '待提交',
      attachments: [],
    },
  });

   const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "attachments",
  });

  useEffect(() => {
    if (isOpen) {
      if (certification) {
        form.reset({
          ...certification,
          applicationDate: new Date(certification.applicationDate),
          expectedCompletionDate: new Date(certification.expectedCompletionDate),
          attachments: certification.attachments || [],
        });
      } else {
        form.reset({
          productId: '',
          certificationType: '',
          issuingBody: '',
          status: '待提交',
          applicationDate: undefined,
          expectedCompletionDate: undefined,
          attachments: [],
        });
      }
    }
  }, [certification, form, isOpen]);

  const isEditMode = !!certification;
  
  const handleRemoveAttachment = (index: number) => {
    remove(index);
    // We also need to re-validate if we want to update the form state,
    // although `react-hook-form` should handle this.
    // Forcing a re-render or re-validation might be needed in complex scenarios.
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? '编辑认证' : '新增认证'}
          </DialogTitle>
          <DialogDescription>
            {isEditMode ? '修改认证的详细信息。' : '添加一个新的认证申请。'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 pt-4"
          >
            <FormField
              control={form.control}
              name="productId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>产品</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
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
                name="certificationType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>认证类型</FormLabel>
                    <FormControl>
                      <Input placeholder="例如: CE, FCC" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="issuingBody"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>发证机构</FormLabel>
                    <FormControl>
                      <Input placeholder="例如: TÜV Rheinland" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="applicationDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>申请日期</FormLabel>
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
              <FormField
                control={form.control}
                name="expectedCompletionDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>预计完成日期</FormLabel>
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
            
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>状态</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="更新状态" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="待提交">待提交</SelectItem>
                      <SelectItem value="进行中">进行中</SelectItem>
                      <SelectItem value="已完成">已完成</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator />
             <div className="space-y-4">
               <div>
                  <FormLabel>相关附件</FormLabel>
                  <p className="text-sm text-muted-foreground">
                    管理与此认证关联的文档。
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
                                 id="attachments-upload"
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
