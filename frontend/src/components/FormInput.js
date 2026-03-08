import React, { useState } from 'react';
import './FormInput.css';

const FormInput = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  touched,
  required = false,
  placeholder = '',
  disabled = false,
  maxLength,
  minLength,
  autoComplete,
  helpText,
  icon,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const showError = touched && error;
  const inputId = `input-${name}`;
  const errorId = `error-${name}`;
  const helpId = `help-${name}`;

  const handleFocus = () => setIsFocused(true);
  
  const handleBlur = (e) => {
    setIsFocused(false);
    if (onBlur) onBlur(e);
  };

  return (
    <div className={`form-input-wrapper ${showError ? 'has-error' : ''} ${isFocused ? 'is-focused' : ''}`}>
      {label && (
        <label htmlFor={inputId} className="form-label">
          {label}
          {required && <span className="required-indicator" aria-label="required">*</span>}
        </label>
      )}
      
      <div className="input-container">
        {icon && (
          <div className="input-icon" aria-hidden="true">
            {icon}
          </div>
        )}
        
        <input
          id={inputId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          required={required}
          placeholder={placeholder}
          maxLength={maxLength}
          minLength={minLength}
          autoComplete={autoComplete}
          className={`form-input ${icon ? 'has-icon' : ''}`}
          aria-invalid={showError ? 'true' : 'false'}
          aria-describedby={`${showError ? errorId : ''} ${helpText ? helpId : ''}`.trim() || undefined}
          {...props}
        />
        
        {maxLength && (
          <div className="char-count" aria-live="polite">
            {value.length}/{maxLength}
          </div>
        )}
      </div>
      
      {showError && (
        <div id={errorId} className="form-error" role="alert">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </div>
      )}
      
      {helpText && !showError && (
        <div id={helpId} className="form-help">
          {helpText}
        </div>
      )}
    </div>
  );
};

export default FormInput;
