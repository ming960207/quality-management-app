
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
import type { Product } from "@/lib/placeholder-data";
import { useEffect } from "react";
import Image from "next/image";

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const productSchema = z.object({
  name: z.string().min(1, "产品名称不能为空"),
  model: z.string().min(1, "产品型号不能为空"),
  code: z.string().min(1, "产品编码不能为空"),
  category: z.enum(["自研", "OEM"], {
    errorMap: () => ({ message: "必须选择一个类别" }),
  }),
  inventory: z.coerce.number().int().nonnegative("库存必须是正整数"),
  imageUrl: z.string().optional(),
  imageFile: z
    .any()
    .refine((files) => !files || files?.length === 0 || files?.[0]?.size <= 5000000, `最大图片大小为 5MB.`)
    .refine(
      (files) => !files || files?.length === 0 || ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
      "只接受 .jpg, .jpeg, .png 和 .webp 格式的图片"
    )
    .optional(),
});

export type ProductFormValues = z.infer<typeof productSchema>;

interface ProductFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (values: ProductFormValues) => void;
  product: Product | null;
  isSubmitting: boolean;
}

export function ProductForm({ isOpen, onOpenChange, onSubmit, product, isSubmitting }: ProductFormProps) {
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      model: "",
      code: "",
      category: "自研",
      inventory: 0,
      imageUrl: "",
    },
  });

  const imageFileRef = form.register("imageFile");

  useEffect(() => {
    if (product) {
      form.reset(product);
    } else {
      form.reset({
        name: "",
        model: "",
        code: "",
        category: "自研",
        inventory: 0,
        imageUrl: "",
        imageFile: undefined,
      });
    }
  }, [product, form]);

  const isEditMode = !!product;
  const watchImageFile = form.watch("imageFile");
  const existingImageUrl = form.watch("imageUrl");

  const previewUrl = watchImageFile?.[0]
    ? URL.createObjectURL(watchImageFile[0])
    : existingImageUrl;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditMode ? "编辑产品" : "新增产品"}</DialogTitle>
          <DialogDescription>
            {isEditMode ? "修改产品信息。" : "添加一个新产品到目录中。"}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="imageFile"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>产品图片</FormLabel>
                   <div className="flex items-center gap-4">
                     {previewUrl && (
                        <Image
                            src={previewUrl}
                            alt="Product preview"
                            width={64}
                            height={64}
                            className="rounded-md object-cover aspect-square"
                            data-ai-hint="product image"
                        />
                     )}
                     <FormControl>
                        <Input type="file" {...imageFileRef} />
                     </FormControl>
                   </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>产品名称</FormLabel>
                  <FormControl>
                    <Input placeholder="例如：光纤光栅温度传感器" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="model"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>产品型号</FormLabel>
                  <FormControl>
                    <Input placeholder="例如：X-45-T" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>产品编码</FormLabel>
                  <FormControl>
                    <Input placeholder="例如：SN-X45-T-001" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>类别</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="选择一个类别" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="自研">自研</SelectItem>
                      <SelectItem value="OEM">OEM</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="inventory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>库存数量</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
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
