import * as React from 'react';
import { useState, useEffect } from 'react';

interface RadioButtonProps {
  className?: string;
  onClick?: (isToggled: boolean) => void;
  value?: boolean;
}

export const RadioButton: React.FC<RadioButtonProps> = ({ className, onClick, value }) => {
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
    <div
      onClick={handleToggle}
      className={`relative w-[35px] h-[14px] bg-red-500 bg-gradient-to-b from-[#FFDE97] to-[#E7A343] border-[1px] border-[#FFDE97] rounded-full cursor-pointer ${className}`}
    >
      <div
        className={`absolute top-[50%] transform -translate-y-1/2 w-5 h-5 bg-white rounded-full transition-transform duration-300 border-[1px] border-[#FFDE97] ${
          isToggled ? 'translate-x-6' : '-translate-x-2'
        }`}
      />
    </div>
  );
};
