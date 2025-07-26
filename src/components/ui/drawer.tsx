import * as React from 'react';
import { Drawer as VaulDrawer } from 'vaul';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { ReactSVG } from 'react-svg';
import iconClose from '@/assets/images/close-button.svg';

const overlayClasses = cva('fixed inset-0 bg-black/50');

const contentClasses = cva(
  'absolute overflow-x-hidden overflow-y-auto top-0 left-[calc((100vw-450px)/2)] h-screen w-full max-w-md p-4 shadow-lg bg-[radial-gradient(rgba(48,47,54,1),rgba(23,21,31,1))] z-50',
  {
    variants: {
      customContainer: {
        true: '[data-vaul-custom-container=true]',
      },
    },
  }
);
export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  direction?: 'top' | 'right' | 'bottom' | 'left';
  className?: string;
  children: React.ReactNode;
}

const Drawer = React.forwardRef<React.ElementRef<typeof VaulDrawer.Content>, DrawerProps>(({ isOpen, onClose, direction = 'bottom', className, children }, ref) => {
  return (
    <VaulDrawer.Root open={isOpen} direction={direction} onOpenChange={(open) => !open && onClose()}>
      <VaulDrawer.Portal>
        <VaulDrawer.Overlay className={overlayClasses()} />
        <VaulDrawer.Content ref={ref} data-vaul-custom-container='true' className={cn(contentClasses(), className)}>
          <VaulDrawer.Title className='sr-only'>Drawer</VaulDrawer.Title>
          <VaulDrawer.Close asChild>
            <button className='mb-[25px]'>
              <ReactSVG src={iconClose} />
            </button>
          </VaulDrawer.Close>
          {children}
        </VaulDrawer.Content>
      </VaulDrawer.Portal>
    </VaulDrawer.Root>
  );
});
Drawer.displayName = 'Drawer';

export { Drawer };
