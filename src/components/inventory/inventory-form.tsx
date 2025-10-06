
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
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { type Product } from './inventory-table';
import { useEffect, useCallback } from 'react';
import { useDebounce } from 'use-debounce';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  description: z.string().optional(),
  category: z.string().optional(),
  barcode: z.string().optional(),
  selling_price: z.preprocess(
    (a) => parseFloat(z.string().parse(a)),
    z.number().positive('Price must be positive.')
  ),
  buying_price: z.preprocess(
    (a) => parseFloat(z.string().parse(a)),
    z.number().positive('Price must be positive.')
  ),
  current_stock: z.preprocess(
    (a) => parseInt(z.string().parse(a), 10),
    z.number().int().min(0, 'Stock cannot be negative.')
  ),
});

type InventoryFormValues = z.infer<typeof formSchema>;

type InventoryFormProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (values: InventoryFormValues) => void;
  product: Product | null;
  onBarcodeScanned: (barcode: string) => Promise<Product | null>;
};

export function InventoryForm({ isOpen, onOpenChange, onSave, product, onBarcodeScanned }: InventoryFormProps) {
  const form = useForm<InventoryFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      category: '',
      barcode: '',
      selling_price: 0,
      buying_price: 0,
      current_stock: 0,
    },
  });

  const barcodeValue = form.watch('barcode');
  const [debouncedBarcode] = useDebounce(barcodeValue, 500);

  const handleBarcodeChange = useCallback(async (barcode: string | undefined) => {
    if (barcode && barcode.length > 5) { // Only scan if barcode is reasonably long
      const scannedProduct = await onBarcodeScanned(barcode);
      if (scannedProduct) {
        // If a product is found, reset the form with its details
        form.reset({
          name: scannedProduct.name,
          description: scannedProduct.description || '',
          category: scannedProduct.category || '',
          barcode: scannedProduct.barcode || '',
          selling_price: scannedProduct.selling_price,
          buying_price: scannedProduct.buying_price,
          current_stock: scannedProduct.current_stock,
        });
      }
    }
  }, [onBarcodeScanned, form]);

  useEffect(() => {
    // This effect triggers the scan logic when the debounced barcode value changes.
    // It's debounced to avoid firing on every keystroke.
    handleBarcodeChange(debouncedBarcode);
  }, [debouncedBarcode, handleBarcodeChange]);

  useEffect(() => {
    if (isOpen) { // Only reset form when dialog opens
      if (product) {
        form.reset({
          name: product.name,
          description: product.description || '',
          category: product.category || '',
          barcode: product.barcode || '',
          selling_price: product.selling_price,
          buying_price: product.buying_price,
          current_stock: product.current_stock,
        });
      } else {
        form.reset({
          name: '',
          description: '',
          category: '',
          barcode: '',
          selling_price: 0,
          buying_price: 0,
          current_stock: 0,
        });
      }
    }
  }, [product, form, isOpen]);

  const onSubmit = (values: InventoryFormValues) => {
    onSave(values);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{product ? 'Edit Product' : 'Add New Product'}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
             <FormField
              control={form.control}
              name="barcode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Barcode (ISBN, UPC, etc.)</FormLabel>
                  <FormControl>
                    <Input autoFocus placeholder="Scan or enter barcode" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Product Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Samsung 42-inch TV" {...field} />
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
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Electronics" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="A short description of the product." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="buying_price"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Buying Price</FormLabel>
                    <FormControl>
                        <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="selling_price"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Selling Price</FormLabel>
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
              name="current_stock"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Stock</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit">Save Product</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
