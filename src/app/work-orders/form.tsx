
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useEffect } from 'react';
import { Slider } from '@/components/ui/slider';
import type { Product } from '@/lib/placeholder-data';
import type { WorkOrder } from './actions';

const formSchema = z.object({
  task: z.string().min(1, '任务名称不能为空'),
  productId: z.string().optional(),
  assignedTo: z.string().min(1, '必须指定负责人'),
  priority: z.enum(['高', '中', '低']),
  status: z.enum(['未开始', '进行中', '已完成']),
  dueDate: z.date({
    required_error: '必须选择一个截止日期',
  }),
  progress: z.number().min(0).max(100),
});

export type WorkOrderFormValues = z.infer<typeof formSchema>;

interface WorkOrderFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (values: WorkOrderFormValues) => void;
  order: WorkOrder | null;
  products: Product[];
  isSubmitting: boolean;
}

export function WorkOrderForm({
  isOpen,
  onOpenChange,
  onSubmit,
  order,
  products,
  isSubmitting,
}: WorkOrderFormProps) {
  const form = useForm<WorkOrderFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      task: '',
      assignedTo: '',
      priority: '中',
      status: '未开始',
      progress: 0,
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (order) {
        form.reset({
          ...order,
          dueDate: new Date(order.dueDate),
          productId: order.productId || '',
        });
      } else {
        form.reset({
          task: '',
          assignedTo: '',
          priority: '中',
          status: '未开始',
          productId: '',
          progress: 0,
          dueDate: undefined,
        });
      }
    }
  }, [order, form, isOpen]);

  const handleFormSubmit = (values: WorkOrderFormValues) => {
    const submissionData = {
      ...values,
      dueDate: format(values.dueDate, 'yyyy-MM-dd'),
    };
    onSubmit(submissionData as any);
  };

  const isEditMode = !!order;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditMode ? '编辑工单' : '新增工单'}</DialogTitle>
          <DialogDescription>
            {isEditMode ? '修改工单的详细信息。' : '添加一个新的任务工单。'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleFormSubmit)}
            className="space-y-4 pt-4"
          >
            <FormField
              control={form.control}
              name="task"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>任务名称</FormLabel>
                  <FormControl>
                    <Input placeholder="例如：校准测试台A" {...field} />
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
                  <FormLabel>关联产品 (可选)</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="选择一个产品" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="">
                        无
                      </SelectItem>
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

            <FormField
              control={form.control}
              name="dueDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>截止日期</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={'outline'}
                          className={cn(
                            'w-full pl-3 text-left font-normal',
                            !field.value && 'text-muted-foreground'
                          )}
                        >
                          {field.value ? (
                            format(field.value, 'PPP')
                          ) : (
                            <span>选择一个日期</span>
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
                        disabled={(date) => date < new Date('1900-01-01')}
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
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>状态</FormLabel>
                    <Select
                      onValueChange={(value) => {
                          field.onChange(value);
                          if(value === '未开始') form.setValue('progress', 0);
                          if(value === '已完成') form.setValue('progress', 100);
                      }}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="更新状态" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="未开始">未开始</SelectItem>
                        <SelectItem value="进行中">进行中</SelectItem>
                        <SelectItem value="已完成">已完成</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            
             <FormField
                control={form.control}
                name="progress"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>进度 ({field.value}%)</FormLabel>
                        <FormControl>
                             <Slider
                                defaultValue={[field.value]}
                                value={[field.value]}
                                onValueChange={(value) => {
                                    field.onChange(value[0]);
                                    if(value[0] > 0 && value[0] < 100) {
                                        form.setValue('status', '进行中');
                                    } else if (value[0] === 100) {
                                        form.setValue('status', '已完成');
                                    } else if (value[0] === 0) {
                                        form.setValue('status', '未开始');
                                    }
                                }}
                                max={100}
                                step={1}
                            />
                        </FormControl>
                         <FormMessage />
                    </FormItem>
                )}
             />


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

    