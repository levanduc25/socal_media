import React from 'react';
import './Button.module.css';

const Button = ({ onClick, children, type = 'button', className = '' }) => {
  return (
    <button type={type} className={`btn ${className}`} onClick={onClick}>
      {children}
    </button>
  );
};
