
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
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
import type { Product } from '@/lib/placeholder-data';
import { useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';
import type { QualityIssue } from './actions';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const formSchema = z.object({
  projectName: z.string().min(1, '项目名称不能为空'),
  productId: z.string().min(1, '必须选择一个产品'),
  type: z.enum(['工程', '生产']),
  description: z.string().min(1, '问题描述不能为空'),
  priority: z.enum(['高', '中', '低']),
  assignedTo: z.string().min(1, '必须指定负责人'),
  status: z.enum(['待处理', '进行中', '已解决', '已关闭']).default('待处理'),
});

export type QualityIssueFormValues = z.infer<typeof formSchema>;

interface QualityIssueFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (values: QualityIssueFormValues) => void;
  issue: QualityIssue | null;
  products: Product[];
  isSubmitting: boolean;
}

export function QualityIssueForm({
  isOpen,
  onOpenChange,
  onSubmit,
  issue,
  products,
  isSubmitting,
}: QualityIssueFormProps) {
  const form = useForm<QualityIssueFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      projectName: '',
      productId: '',
      type: '工程',
      description: '',
      priority: '中',
      assignedTo: '',
      status: '待处理',
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (issue) {
        form.reset(issue);
      } else {
        form.reset({
          projectName: '',
          productId: '',
          type: '工程',
          description: '',
          priority: '中',
          assignedTo: '',
          status: '待处理',
        });
      }
    }
  }, [issue, form, isOpen]);

  const isEditMode = !!issue;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? '编辑质量问题' : '新增质量问题'}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? '修改现有质量问题的详细信息。'
              : '添加一个新的质量问题到台账中。'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 pt-4"
          >
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>问题类型</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex space-x-4"
                    >
                      <FormItem className="flex items-center space-x-2">
                        <FormControl>
                          <RadioGroupItem value="工程" />
                        </FormControl>
                        <FormLabel className="font-normal">工程</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-2">
                        <FormControl>
                          <RadioGroupItem value="生产" />
                        </FormControl>
                        <FormLabel className="font-normal">生产</FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="projectName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>项目名称</FormLabel>
                  <FormControl>
                    <Input placeholder="例如：Z-99升级项目" {...field} />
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

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>问题描述</FormLabel>
                  <FormControl>
                    <Textarea placeholder="详细描述问题..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="assignedTo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>负责人</FormLabel>
                    <FormControl>
                      <Input placeholder="例如: 张三" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>优先级</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="选择优先级" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="高">高</SelectItem>
                        <SelectItem value="中">中</SelectItem>
                        <SelectItem value="低">低</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            {isEditMode && (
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
                        <SelectItem value="待处理">待处理</SelectItem>
                        <SelectItem value="进行中">进行中</SelectItem>
                        <SelectItem value="已解决">已解决</SelectItem>
                        <SelectItem value="已关闭">已关闭</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}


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
