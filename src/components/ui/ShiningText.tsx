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
    rose: 'from-[#2d1b22] via-[#b8566d] to-[#9c3f57]',
    sky: 'from-[#2d1b22] via-[#c49a5c] to-[#8d6b38]',
    pearl: 'from-[#fffdfc] via-[#f4e4d6] to-[#fffdfc]',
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
