import { useState, useEffect, FC } from 'react';
import { appControlSurfaceClass } from '@/ui/app-styles';


interface RadioButtonProps {
  onClick?: (isToggled: boolean) => void;
  value?: boolean;
}

export const RadioButton: FC<RadioButtonProps> = ({ onClick, value }) => {
  const [isToggled, setIsToggled] = useState<boolean | undefined>(value);

  // Синхронизируем внутреннее состояние, если проп value меняется извне
  useEffect(() => {
    if (typeof value === 'boolean') {
      setIsToggled(value);
    }
  }, [value]);

  const handleToggle = () => {
    setIsToggled((prev) => !prev);
    if (onClick) {
      onClick(!isToggled);
    }
  };
  return (
    <button
      type="button"
      onClick={handleToggle}
      className={`relative h-8 w-14 rounded-full transition-colors ${appControlSurfaceClass}`}
    >
      <div
        className={`absolute top-[50%] h-5 w-5 -translate-y-1/2 rounded-full border border-[rgba(0,0,0,0.82)] bg-[var(--color-primary)] transition-transform duration-300 ${
          isToggled ? 'translate-x-7' : 'translate-x-1'
        }`}
      />
    </button>
  );
};
