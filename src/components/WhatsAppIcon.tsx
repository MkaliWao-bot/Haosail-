import React from 'react';

interface WhatsAppIconProps {
  className?: string;
}

export const WhatsAppIcon: React.FC<WhatsAppIconProps> = ({
  className = 'h-4 w-4',
}) => (
  <img
    src="/assets/aistudio/pngegg_9ebef9c8.png"
    alt=""
    width={64}
    height={64}
    aria-hidden="true"
    className={`block max-w-full max-h-full object-contain shrink-0 pointer-events-none select-none ${className}`}
  />
);
