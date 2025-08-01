import React, { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '', title, subtitle }) => {
  return (
    <div className={`bg-white shadow rounded-lg overflow-hidden ${className}`}>
      {(title || subtitle) && (
        <div className="px-4 py-5 sm:p-6 border-b border-gray-200">
          {title && (
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="text-sm text-gray-600">
              {subtitle}
            </p>
          )}
        </div>
      )}
      <div className={title || subtitle ? "px-4 py-5 sm:p-6" : "px-4 py-5 sm:p-6"}>
        {children}
      </div>
    </div>
  );
};

export default Card;