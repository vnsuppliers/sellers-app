import { useEffect, useState } from "react";
import {
  Bell,
  Package,
  ShoppingCart,
  AlertTriangle,
  Check,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { OrderNotificationService } from "@/services/OrderNotificationService";

interface Notification {
  id: string;
  type: "order" | "stock" | "promotion";
  title: string;
  message: string;
  created_at: string;
  read: boolean;
}

const iconMap = {
  order: ShoppingCart,
  stock: AlertTriangle,
  promotion: Package,
};

const colorMap = {
  order: "bg-primary/10 text-primary",
  stock: "bg-warning/10 text-warning",
  promotion: "bg-accent/10 text-accent",
};

export function NotificationDropdown() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);

  // Fetch notifications via service
  const fetchNotifications = async () => {
    const data = await OrderNotificationService.getOrderNotifications();

    if (!data) return;

    setNotifications(data.notifications || []);
    setUnreadCount(data.unread_count || 0);
  };

  // Initial load + polling
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, []);

// Mark single read
const markAsRead = async (id: string) => {
  await OrderNotificationService.markAsReadOrderNotification(id);

  setNotifications((prev) =>
    prev.map((n) => (n.id === id ? { ...n, read: true } : n))
  );

  setUnreadCount((c) => Math.max(c - 1, 0));
};

// Mark all read
const markAllAsRead = async () => {
  await OrderNotificationService.markAsReadAllOrderNotification();

  setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  setUnreadCount(0);
};

// Remove single notification (UI only)
const removeNotification = (id: string) => {
  setNotifications((prev) => {
    const removed = prev.find((n) => n.id === id);

    if (removed && !removed.read) {
      setUnreadCount((c) => Math.max(c - 1, 0));
    }

    return prev.filter((n) => n.id !== id);
  });
};

// Clear all
const clearAll = async () => {
  await OrderNotificationService.clearAllOrderNotification();
  setNotifications([]);
  setUnreadCount(0);
};

// dismiss.
const dismissNotification = async (id: string) => {
  await OrderNotificationService.dismissOrderNotification(id);

  setNotifications((prev) => prev.filter((n) => n.id !== id));
  setUnreadCount((c) => Math.max(c - 1, 0));
};



  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5 text-muted-foreground" />

          {/* Unread badge */}
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-xs text-destructive-foreground">
              {unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-80 p-0" align="end">
        {/* Header */}
        <div className="flex items-center justify-between border-b p-4">
          <h3 className="font-semibold">Notifications</h3>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs"
              onClick={markAllAsRead}
            >
              Mark all read
            </Button>
          )}
        </div>

        {/* List */}
        <div className="max-h-[400px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center py-8">
              <Bell className="h-10 w-10 text-muted-foreground/50" />
              <p className="mt-2 text-sm text-muted-foreground">
                No notifications
              </p>
            </div>
          ) : (
            notifications.map((n) => {
              const Icon = iconMap[n.type];
              return (
                <div
                  key={n.id}
                  className={cn(
                    "flex gap-3 border-b p-4 hover:bg-muted/50",
                    !n.read && "bg-primary/5"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-lg",
                      colorMap[n.type]
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-2">
                      <p className={cn("text-sm", !n.read && "font-medium")}>
                        {n.title}
                      </p>
                      <button onClick={() => dismissNotification(n.id)}>
                        <X className="h-3.5 w-3.5 text-muted-foreground" />
                      </button>
                    </div>

                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                      {n.message}
                    </p>

                    <div className="mt-2 flex justify-between">
                      <span className="text-xs text-muted-foreground">
                        {new Date(n.created_at).toLocaleString()}
                      </span>

                      {!n.read && (
                        <button
                          onClick={() => markAsRead(n.id)}
                          className="flex items-center gap-1 text-xs text-primary"
                        >
                          <Check className="h-3 w-3" />
                          Mark read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="border-t p-3">
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-xs text-muted-foreground"
              onClick={clearAll}
            >
              Clear all notifications
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
