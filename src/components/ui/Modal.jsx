import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from './Dialog.jsx';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription
} from './Sheet.jsx';
import { cn } from '../../utils/cn.js';

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  size = 'md',
  showClose = true,
  className = ''
}) {
  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
    xl: 'max-w-5xl',
    full: 'max-w-7xl'
  };

  return (
    <Dialog open={Boolean(isOpen)} onOpenChange={(open) => { if (!open) onClose?.(); }}>
      <DialogContent
        showClose={showClose}
        className={cn(sizeClasses[size] || sizeClasses.md, className)}
      >
        {(title || subtitle) && (
          <DialogHeader>
            {title && (
              <DialogTitle>
                {title}
              </DialogTitle>
            )}
            {subtitle && (
              <DialogDescription>
                {subtitle}
              </DialogDescription>
            )}
          </DialogHeader>
        )}
        <div className="min-h-0 overflow-y-auto">{children}</div>
      </DialogContent>
    </Dialog>
  );
}

export function Drawer({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  position = 'right',
  className = ''
}) {
  return (
    <Sheet open={Boolean(isOpen)} onOpenChange={(open) => { if (!open) onClose?.(); }}>
      <SheetContent
        side={position === 'left' ? 'left' : 'right'}
        className={cn(className)}
      >
        {(title || subtitle) && (
          <SheetHeader>
            {title && (
              <SheetTitle>
                {title}
              </SheetTitle>
            )}
            {subtitle && (
              <SheetDescription>
                {subtitle}
              </SheetDescription>
            )}
          </SheetHeader>
        )}
        <div className="mt-4 min-h-0 overflow-y-auto flex-1">{children}</div>
      </SheetContent>
    </Sheet>
  );
}

export default Modal;
