
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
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
import { Paperclip, PlusCircle, Trash2, X, File as FileIcon, Upload } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const attachmentSchema = z.object({
  name: z.string().min(1, "附件名称不能为空"),
  url: z.string().url("必须是一个有效的 URL"),
});

const productSchema = z.object({
  name: z.string().min(1, "产品名称不能为空"),
  model: z.string().min(1, "产品型号不能为空"),
  code: z.string().min(1, "产品编码不能为空"),
  category: z.enum(["自研", "OEM", "开发中"], {
    errorMap: () => ({ message: "必须选择一个类别" }),
  }),
  inventory: z.coerce.number().int().nonnegative("库存必须是正整数"),
  imageUrl: z.string().url("图片 URL 无效").optional().or(z.literal('')),
  imageFile: z
    .any()
    .refine(
      (files) => !files?.[0] || ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
      "只支持 .jpg, .jpeg, .png 和 .webp 格式。"
    ).optional(),
  attachments: z.array(attachmentSchema).optional(),
  attachmentFiles: z.any().optional(),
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
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "attachments",
  });
  
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (product) {
        form.reset({
          ...product,
          imageFile: undefined,
          attachmentFiles: undefined,
          attachments: product.attachments || [],
        });
        if(product.imageUrl) {
            setImagePreview(product.imageUrl);
        } else {
            setImagePreview(null);
        }
      } else {
        form.reset({
          name: "",
          model: "",
          code: "",
          category: "自研",
          inventory: 0,
          imageUrl: "",
          imageFile: undefined,
          attachmentFiles: undefined,
          attachments: [],
        });
        setImagePreview(null);
      }
    }
  }, [product, form, isOpen]);
  
  const isEditMode = !!product;
  const imageFile = form.watch("imageFile");

  useEffect(() => {
    if (imageFile && imageFile.length > 0) {
      const file = imageFile[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else if (product?.imageUrl) {
        setImagePreview(product.imageUrl);
    } else {
        setImagePreview(null);
    }
  }, [imageFile, product]);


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
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-1">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                    control={form.control}
                    name="imageFile"
                    render={({ field: { onChange, value, ...rest } }) => (
                        <FormItem className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-4">
                            <FormLabel htmlFor="image-upload" className="w-full cursor-pointer">
                                <div className="flex flex-col items-center gap-2">
                                {imagePreview ? (
                                    <Image
                                        src={imagePreview}
                                        alt="Product preview"
                                        width={128}
                                        height={128}
                                        className="rounded-md object-cover aspect-square"
                                        data-ai-hint="product image"
                                    />
                                ) : (
                                    <div className="w-32 h-32 rounded-md bg-muted flex items-center justify-center">
                                    <Upload className="w-8 h-8 text-muted-foreground"/>
                                    </div>
                                )}
                                <span className="text-sm text-primary underline-offset-4 hover:underline">
                                    {isEditMode ? '更改图片' : '上传图片'}
                                </span>
                                </div>
                            </FormLabel>
                            <FormControl>
                                <Input 
                                id="image-upload"
                                type="file" 
                                className="sr-only"
                                accept="image/*"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  onChange(file ? [file] : []);
                                }}
                                {...rest}
                                />
                            </FormControl>
                             <FormDescription className="text-xs text-center">
                                支持 PNG, JPG, WEBP 格式。
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                    />

                <div className="space-y-4">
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
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                        <SelectItem value="开发中">开发中</SelectItem>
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
                    管理与此产品关联的文档。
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
                        <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="h-6 w-6">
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
