import { useState } from 'react';
import { VendorLayout } from '@/components/layout/VendorLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Plus, 
  Tag, 
  Calendar,
  Percent,
  Trash2,
  Copy
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';

interface Promotion {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrder: number;
  usageLimit: number;
  usedCount: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

const initialPromotions: Promotion[] = [
  { 
    id: '1', 
    code: 'SAVE20', 
    type: 'percentage', 
    value: 20, 
    minOrder: 50,
    usageLimit: 100,
    usedCount: 45,
    startDate: '2024-01-01',
    endDate: '2024-01-31',
    isActive: true
  },
  { 
    id: '2', 
    code: 'FLAT10', 
    type: 'fixed', 
    value: 10, 
    minOrder: 30,
    usageLimit: 200,
    usedCount: 123,
    startDate: '2024-01-01',
    endDate: '2024-02-28',
    isActive: true
  },
  { 
    id: '3', 
    code: 'WELCOME15', 
    type: 'percentage', 
    value: 15, 
    minOrder: 25,
    usageLimit: 500,
    usedCount: 287,
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    isActive: true
  },
];

export default function Promotions() {
  const [promotions, setPromotions] = useState<Promotion[]>(initialPromotions);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    code: '',
    type: 'percentage' as 'percentage' | 'fixed',
    value: '',
    minOrder: '',
    usageLimit: '',
    startDate: '',
    endDate: ''
  });

  const handleAddPromotion = () => {
    const newPromotion: Promotion = {
      id: Date.now().toString(),
      code: formData.code.toUpperCase(),
      type: formData.type,
      value: parseFloat(formData.value),
      minOrder: parseFloat(formData.minOrder) || 0,
      usageLimit: parseInt(formData.usageLimit) || 0,
      usedCount: 0,
      startDate: formData.startDate,
      endDate: formData.endDate,
      isActive: true
    };
    setPromotions([...promotions, newPromotion]);
    setIsDialogOpen(false);
    setFormData({ code: '', type: 'percentage', value: '', minOrder: '', usageLimit: '', startDate: '', endDate: '' });
    toast({ title: "Promotion created successfully!" });
  };

  const togglePromotion = (id: string) => {
    setPromotions(promotions.map(p => 
      p.id === id ? { ...p, isActive: !p.isActive } : p
    ));
  };

  const deletePromotion = (id: string) => {
    setPromotions(promotions.filter(p => p.id !== id));
    toast({ title: "Promotion deleted", variant: "destructive" });
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({ title: "Code copied to clipboard!" });
  };

  return (
    <VendorLayout title="Promotions & Discounts">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <p className="text-muted-foreground">
          Create and manage discount codes for your products
        </p>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gradient-primary">
              <Plus className="mr-2 h-4 w-4" />
              Create Promotion
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Promotion</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Discount Code</Label>
                <Input 
                  value={formData.code}
                  onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}
                  placeholder="e.g., SAVE20"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Discount Type</Label>
                  <Select 
                    value={formData.type} 
                    onValueChange={(v: 'percentage' | 'fixed') => setFormData({...formData, type: v})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage (%)</SelectItem>
                      <SelectItem value="fixed">Fixed Amount ($)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Value</Label>
                  <Input 
                    type="number"
                    value={formData.value}
                    onChange={(e) => setFormData({...formData, value: e.target.value})}
                    placeholder={formData.type === 'percentage' ? '20' : '10.00'}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Min Order ($)</Label>
                  <Input 
                    type="number"
                    value={formData.minOrder}
                    onChange={(e) => setFormData({...formData, minOrder: e.target.value})}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Usage Limit</Label>
                  <Input 
                    type="number"
                    value={formData.usageLimit}
                    onChange={(e) => setFormData({...formData, usageLimit: e.target.value})}
                    placeholder="100"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input 
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Input 
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                  />
                </div>
              </div>
              <Button className="w-full gradient-primary" onClick={handleAddPromotion}>
                Create Promotion
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Promotions Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {promotions.map((promo) => (
          <div 
            key={promo.id} 
            className={`rounded-xl border bg-card p-6 shadow-card transition-all ${
              promo.isActive ? 'border-border' : 'border-border/50 opacity-60'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`rounded-lg p-2 ${promo.isActive ? 'bg-primary/10' : 'bg-muted'}`}>
                  <Tag className={`h-5 w-5 ${promo.isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-foreground">{promo.code}</span>
                    <button onClick={() => copyCode(promo.code)}>
                      <Copy className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                    </button>
                  </div>
                  <span className="text-2xl font-bold text-primary">
                    {promo.type === 'percentage' ? `${promo.value}%` : `$${promo.value}`}
                  </span>
                </div>
              </div>
              <Switch 
                checked={promo.isActive}
                onCheckedChange={() => togglePromotion(promo.id)}
              />
            </div>

            <div className="mt-4 space-y-2 border-t border-border pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Min Order</span>
                <span className="font-medium text-foreground">${promo.minOrder}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Usage</span>
                <span className="font-medium text-foreground">{promo.usedCount} / {promo.usageLimit}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Valid Until</span>
                <span className="font-medium text-foreground">{promo.endDate}</span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-4">
              <div className="h-2 rounded-full bg-muted">
                <div 
                  className="h-2 rounded-full bg-primary transition-all"
                  style={{ width: `${(promo.usedCount / promo.usageLimit) * 100}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {Math.round((promo.usedCount / promo.usageLimit) * 100)}% used
              </p>
            </div>

            <Button 
              variant="ghost" 
              size="sm" 
              className="mt-4 w-full text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => deletePromotion(promo.id)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {promotions.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12">
          <Tag className="h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-medium text-foreground">No promotions yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Create your first promotion to boost sales
          </p>
        </div>
      )}
    </VendorLayout>
  );
}
