'use client';

import React from 'react';

interface BilingualTextProps {
  english: string;
  hindi?: string;
  className?: string;
  hindiClassName?: string;
}

export const BilingualText: React.FC<BilingualTextProps> = ({
  english,
  hindi,
  className = '',
  hindiClassName = '',
}) => (
  <span className={`block min-w-0 ${className}`}>
    <span lang="en" className="block">{english}</span>
    {hindi && (
      <span lang="hi" className={`mt-0.5 block text-cyan-100/90 ${hindiClassName}`}>
        {hindi}
      </span>
    )}
  </span>
);
