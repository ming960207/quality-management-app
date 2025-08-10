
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
import { Trash2, File as FileIcon } from 'lucide-react';
import type { Product } from '@/lib/placeholder-data';
import type { Solution } from './actions';
import { useEffect } from 'react';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';


const attachmentSchema = z.object({
  name: z.string().min(1, '附件名称不能为空'),
  url: z.string().url('必须是一个有效的 URL'),
});

const formSchema = z.object({
  projectName: z.string().min(1, '项目名称不能为空'),
  productId: z.string().min(1, '必须选择一个关联产品'),
  status: z.enum(['分析中', '已关闭', '待定']),
  replacementParts: z.string().optional(),
  notes: z.string().optional(),
  attachments: z.array(attachmentSchema).optional(),
  attachmentFiles: z.any().optional(),
});

export type SolutionFormValues = z.infer<typeof formSchema>;

interface SolutionFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (values: SolutionFormValues) => void;
  solution: Solution | null;
  products: Product[];
  isSubmitting: boolean;
}

export function SolutionForm({
  isOpen,
  onOpenChange,
  onSubmit,
  solution,
  products,
  isSubmitting,
}: SolutionFormProps) {
  const form = useForm<SolutionFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      projectName: '',
      productId: '',
      status: '分析中',
      replacementParts: '',
      notes: '',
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
      if (solution) {
        form.reset({
          ...solution,
          attachments: solution.attachments || [],
        });
      } else {
        form.reset({
          projectName: '',
          productId: '',
          status: '分析中',
          replacementParts: '',
          notes: '',
          attachments: [],
          attachmentFiles: undefined,
        });
      }
    }
  }, [solution, form, isOpen]);

  const isEditMode = !!solution;
  
  const handleRemoveAttachment = (index: number) => {
    remove(index);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? '编辑解决方案' : '新增解决方案'}
          </DialogTitle>
          <DialogDescription>
            {isEditMode ? '修改解决方案的详细信息。' : '为台账添加一个新的解决方案。'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 pt-4"
          >
            <div className="grid grid-cols-2 gap-4">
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
                    <FormLabel>关联产品</FormLabel>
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
            </div>

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>解决方案提供情况</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="更新状态" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="分析中">分析中</SelectItem>
                      <SelectItem value="已关闭">已关闭</SelectItem>
                      <SelectItem value="待定">待定</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="replacementParts"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>更换配件清单</FormLabel>
                  <FormControl>
                    <Textarea placeholder="输入更换的配件，每行一个..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>解决方案备注</FormLabel>
                  <FormControl>
                    <Textarea placeholder="输入解决方案的详细备注..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            

            <Separator />
             <div className="space-y-4">
               <div>
                  <FormLabel>相关附件</FormLabel>
                  <p className="text-sm text-muted-foreground">
                    管理与此解决方案关联的文档。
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
                                 id="attachments-upload-sol"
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
