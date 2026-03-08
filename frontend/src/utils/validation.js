// Real-time form validation utilities

import { useState } from 'react';

export const validators = {
  email: (value) => {
    if (!value) return 'Email is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) return 'Please enter a valid email address';
    return '';
  },

  password: (value) => {
    if (!value) return 'Password is required';
    if (value.length < 6) return 'Password must be at least 6 characters';
    if (value.length > 128) return 'Password is too long';
    return '';
  },

  name: (value) => {
    if (!value) return 'Name is required';
    if (value.trim().length < 2) return 'Name must be at least 2 characters';
    if (value.length > 100) return 'Name cannot exceed 100 characters';
    return '';
  },

  feedbackText: (value) => {
    if (!value) return 'Feedback text is required';
    const trimmed = value.trim();
    if (trimmed.length < 10) return 'Feedback must be at least 10 characters';
    if (trimmed.length > 2000) return 'Feedback cannot exceed 2000 characters';
    return '';
  },

  postTitle: (value) => {
    if (!value) return 'Title is required';
    const trimmed = value.trim();
    if (trimmed.length < 5) return 'Title must be at least 5 characters';
    if (trimmed.length > 200) return 'Title cannot exceed 200 characters';
    return '';
  },

  postContent: (value) => {
    if (!value) return 'Content is required';
    const trimmed = value.trim();
    if (trimmed.length < 10) return 'Content must be at least 10 characters';
    if (trimmed.length > 5000) return 'Content cannot exceed 5000 characters';
    return '';
  },

  required: (value, fieldName = 'This field') => {
    if (!value || (typeof value === 'string' && !value.trim())) {
      return `${fieldName} is required`;
    }
    return '';
  }
};

export const validateForm = (fields, rules) => {
  const errors = {};
  let isValid = true;

  Object.keys(rules).forEach(fieldName => {
    const value = fields[fieldName];
    const validator = rules[fieldName];
    
    if (typeof validator === 'function') {
      const error = validator(value);
      if (error) {
        errors[fieldName] = error;
        isValid = false;
      }
    }
  });

  return { isValid, errors };
};

export const useFormValidation = (initialState, validationRules) => {
  const [values, setValues] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validateField = (name, value) => {
    if (validationRules[name]) {
      const error = validationRules[name](value);
      setErrors(prev => ({ ...prev, [name]: error }));
      return error === '';
    }
    return true;
  };

  const handleChange = (name, value) => {
    setValues(prev => ({ ...prev, [name]: value }));
    if (touched[name]) {
      validateField(name, value);
    }
  };

  const handleBlur = (name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    validateField(name, values[name]);
  };

  const validateAll = () => {
    const { isValid, errors: newErrors } = validateForm(values, validationRules);
    setErrors(newErrors);
    setTouched(Object.keys(validationRules).reduce((acc, key) => ({ ...acc, [key]: true }), {}));
    return isValid;
  };

  const reset = () => {
    setValues(initialState);
    setErrors({});
    setTouched({});
  };

  return {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    validateAll,
    reset,
    setValues
  };
};
