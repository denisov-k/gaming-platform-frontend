import { useState, useEffect, FC } from 'react';
import { cn } from '@/lib/utils';

interface RadioButtonProps {
  onClick?: (isToggled: boolean) => void;
  value?: boolean;
  // For screen readers: what the switch turns on.
  label?: string;
}

// An on/off switch. Off: a grey track and knob; on: a blue track with a white
// knob on the right - the state reads at a glance.
export const RadioButton: FC<RadioButtonProps> = ({ onClick, value, label }) => {
  const [isToggled, setIsToggled] = useState<boolean>(Boolean(value));

  // Follows the value when it changes from outside.
  useEffect(() => {
    if (typeof value === 'boolean') {
      setIsToggled(value);
    }
  }, [value]);

  const handleToggle = () => {
    setIsToggled((prev) => !prev);
    onClick?.(!isToggled);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isToggled}
      aria-label={label}
      onClick={handleToggle}
      className={cn(
        'relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200',
        isToggled ? 'bg-[var(--color-primary)]' : 'bg-[rgba(255,255,255,0.14)]'
      )}
    >
      <span
        className={cn(
          'absolute left-0 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.4)] transition-transform duration-200',
          isToggled ? 'translate-x-6 bg-white' : 'translate-x-1 bg-[rgba(200,206,214,0.9)]'
        )}
      />
    </button>
  );
};
