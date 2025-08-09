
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
import { useEffect, useState } from "react";
import Image from "next/image";
import { Paperclip, X } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const attachmentSchema = z.object({
  name: z.string(),
  url: z.string(),
});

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
  attachments: z.array(attachmentSchema).optional(),
  attachmentFiles: z
    .any()
    .refine((files) => !files || Array.from(files).every(file => (file as File).size <= 10000000), `单个附件最大为 10MB.`)
    .optional(),
  // These fields are included for data consistency but not directly edited in this form
  processChartUrl: z.string().optional(),
  bomUrl: z.string().optional(),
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
      attachments: [],
      processChartUrl: "",
      bomUrl: "",
    },
  });

  const imageFileRef = form.register("imageFile");
  const attachmentFilesRef = form.register("attachmentFiles");

  useEffect(() => {
    if (isOpen) {
      if (product) {
        form.reset({
          ...product,
          attachments: product.attachments || [],
          imageFile: undefined,
          attachmentFiles: undefined,
        });
      } else {
        form.reset({
          name: "",
          model: "",
          code: "",
          category: "自研",
          inventory: 0,
          imageUrl: "",
          attachments: [],
          imageFile: undefined,
          attachmentFiles: undefined,
          processChartUrl: "",
          bomUrl: "",
        });
      }
    }
  }, [product, form, isOpen]);
  
  const isEditMode = !!product;
  const watchImageFile = form.watch("imageFile");
  const existingImageUrl = form.watch("imageUrl");
  const watchAttachments = form.watch("attachments") || [];

  const previewUrl = watchImageFile?.[0]
    ? URL.createObjectURL(watchImageFile[0])
    : existingImageUrl;
    
  const removeAttachment = (index: number) => {
    const updatedAttachments = [...watchAttachments];
    updatedAttachments.splice(index, 1);
    form.setValue("attachments", updatedAttachments, { shouldValidate: true });
  }

  const handleSave = () => {
    form.handleSubmit(onSubmit)();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditMode ? "编辑产品" : "新增产品"}</DialogTitle>
          <DialogDescription>
            {isEditMode ? "修改产品信息和附件。" : "添加一个新产品并上传相关附件。"}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={(e) => e.preventDefault()} className="space-y-6 p-1">
            <FormField
              control={form.control}
              name="imageFile"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>产品图片</FormLabel>
                   <div className="flex items-center gap-4">
                     {previewUrl ? (
                        <Image
                            src={previewUrl}
                            alt="Product preview"
                            width={64}
                            height={64}
                            className="rounded-md object-cover aspect-square"
                            data-ai-hint="product image"
                        />
                     ) : (
                       <div className="w-16 h-16 rounded-md bg-muted flex items-center justify-center">
                         <Paperclip className="w-6 h-6 text-muted-foreground"/>
                        </div>
                     )}
                     <FormControl>
                        <Input type="file" {...imageFileRef} />
                     </FormControl>
                   </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            </div>

            <Separator />

            <div className="space-y-4">
               <div>
                  <FormLabel>产品附件</FormLabel>
                  <p className="text-sm text-muted-foreground">
                    管理与此产品关联的文档，如规格书、测试报告等。
                  </p>
               </div>

                {watchAttachments.length > 0 && (
                    <div className="space-y-2">
                        {watchAttachments.map((att, index) => (
                            <div key={index} className="flex items-center justify-between p-2 border rounded-md">
                                <a href={att.url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline truncate">
                                  <Paperclip className="inline-block mr-2 h-4 w-4" />
                                  {att.name}
                                </a>
                                <Button type="button" variant="ghost" size="icon" onClick={() => removeAttachment(index)}>
                                    <X className="h-4 w-4" />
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
                    <FormLabel>上传新附件</FormLabel>
                    <FormControl>
                      <Input type="file" multiple {...attachmentFilesRef} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>取消</Button>
              <Button type="button" onClick={handleSave} disabled={isSubmitting}>
                {isSubmitting ? '保存中...' : '保存'}
                </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
