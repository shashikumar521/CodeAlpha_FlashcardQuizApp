import React from 'react';

interface IconProps {
  name: string;
  className?: string;
  filled?: boolean;
  ariaHidden?: boolean;
}

export const Icon: React.FC<IconProps> = ({
  name,
  className = 'text-[20px]',
  filled = false,
  ariaHidden = true,
}) => (
  <span
    aria-hidden={ariaHidden}
    className={`material-symbols-outlined ${filled ? 'filled' : ''} ${className}`}
  >
    {name}
  </span>
);
