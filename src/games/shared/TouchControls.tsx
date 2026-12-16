import React from 'react';

interface TouchHoldButtonProps {
  label: React.ReactNode;
  onPressStart: () => void;
  onPressEnd: () => void;
  className?: string;
  ariaLabel: string;
}

export const TouchHoldButton: React.FC<TouchHoldButtonProps> = ({
  label,
  onPressStart,
  onPressEnd,
  className = '',
  ariaLabel,
}) => {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onPointerDown={(e) => {
        e.preventDefault();
        onPressStart();
      }}
      onPointerUp={(e) => {
        e.preventDefault();
        onPressEnd();
      }}
      onPointerLeave={onPressEnd}
      onPointerCancel={onPressEnd}
      className={`touch-none select-none flex items-center justify-center rounded-2xl font-bold shadow-md active:scale-95 transition-transform min-h-[52px] min-w-[56px] cursor-pointer ${className}`}
    >
      {label}
    </button>
  );
};
