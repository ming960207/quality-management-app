
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Product, ProductionPlan } from "@/lib/placeholder-data";
import { useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";

const formSchema = z.object({
  projectName: z.string().min(1, "项目名称不能为空"),
  productId: z.string().min(1, "必须选择一个产品"),
  week: z.string().regex(/^\d{4}-W(0[1-9]|[1-4][0-9]|5[0-3])$/, "周格式必须为 YYYY-Www, 例如 2024-W32"),
  plannedQuantity: z.coerce.number().int().positive("计划数量必须是正整数"),
  shippingDestination: z.string().optional(),
  specialNotes: z.string().optional(),
});

export type ProductionPlanFormValues = z.infer<typeof formSchema>;

interface ProductionPlanFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (values: ProductionPlanFormValues) => void;
  plan: ProductionPlan | null;
  products: Product[];
  isSubmitting: boolean;
}

export function ProductionPlanForm({
  isOpen,
  onOpenChange,
  onSubmit,
  plan,
  products,
  isSubmitting,
}: ProductionPlanFormProps) {
  const form = useForm<ProductionPlanFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      projectName: "",
      productId: "",
      week: "",
      plannedQuantity: 0,
      shippingDestination: "",
      specialNotes: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (plan) {
        form.reset({
          projectName: plan.projectName,
          productId: plan.productId,
          week: plan.week,
          plannedQuantity: plan.plannedQuantity,
          shippingDestination: plan.shippingDestination || "",
          specialNotes: plan.specialNotes || "",
        });
      } else {
        form.reset({
          projectName: "",
          productId: "",
          week: "",
          plannedQuantity: 0,
          shippingDestination: "",
          specialNotes: "",
        });
      }
    }
  }, [plan, form, isOpen]);

  const isEditMode = !!plan;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditMode ? "编辑生产计划" : "新增生产计划"}</DialogTitle>
          <DialogDescription>
            {isEditMode ? "修改现有生产计划的详细信息。" : "添加一个新的生产计划到列表中。"}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <FormField
              control={form.control}
              name="projectName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>项目名称</FormLabel>
                  <FormControl>
                    <Input placeholder="例如：出口订单-欧洲" {...field} />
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
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                name="week"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>生产周</FormLabel>
                    <FormControl>
                      <Input placeholder="例如: 2024-W32" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="plannedQuantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>计划数量</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
             <FormField
                control={form.control}
                name="shippingDestination"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>发货地</FormLabel>
                    <FormControl>
                      <Input placeholder="例如：德国汉堡" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            <FormField
              control={form.control}
              name="specialNotes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>特殊备注</FormLabel>
                  <FormControl>
                    <Textarea placeholder="输入特殊要求或备注..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>取消</Button>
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
