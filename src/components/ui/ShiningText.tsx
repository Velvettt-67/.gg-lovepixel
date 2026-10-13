import React from 'react';

interface ShiningTextProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'rose' | 'sky' | 'pearl';
}

export const ShiningText: React.FC<ShiningTextProps> = ({
  children,
  className = '',
  variant = 'rose',
}) => {
  const gradientMap = {
    rose: 'from-[#2c0e18] via-[#e8a8b8] to-[#2c0e18]',
    sky: 'from-[#0b1824] via-[#7dd3fc] to-[#0b1824]',
    pearl: 'from-white via-[#fce7ee] to-white',
  };

  return (
    <span
      className={`inline-block bg-gradient-to-r ${gradientMap[variant]} bg-[length:250%_100%] bg-clip-text text-transparent animate-shining-text ${className}`}
      style={{
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      }}
    >
      {children}
    </span>
  );
};
