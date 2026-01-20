// src/components/products/DeleteProductModal.tsx
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ProductService } from '@/services/ProductService';
import { useToast } from '@/hooks/use-toast';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId: string;
  onProductDeleted: (id: string) => void;
}

export default function DeleteProductModal({ open, onOpenChange, productId, onProductDeleted }: Props) {
  const { toast } = useToast();

  const handleDelete = async () => {
    try {
      await ProductService.deleteProduct(productId);
      onProductDeleted(productId);
      onOpenChange(false);
      toast({ title: 'Product deleted', variant: 'destructive' });
    } catch (err) {
      toast({ title: 'Error deleting product', variant: 'destructive' });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Delete Product</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <p>Are you sure you want to delete this product?</p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button className="bg-red-600 hover:bg-red-700" onClick={handleDelete}>Delete</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
