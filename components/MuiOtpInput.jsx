import React, { useState, useRef } from 'react';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';

export default function MuiOtpInput({ length = 6, onChange }) {
  const [otpValues, setOtpValues] = useState(Array(length).fill(''));
  const inputsRef = useRef([]);

  const focusInput = (index) => {
    if (inputsRef.current[index]) {
      inputsRef.current[index].focus();
    }
  };

  const handleChange = (e, index) => {
    const val = e.target.value;

    if (/^\d*$/.test(val)) { // only digits
      const newOtpValues = [...otpValues];
      newOtpValues[index] = val.slice(-1); // last digit only
      setOtpValues(newOtpValues);

      if (val && index < length - 1) {
        focusInput(index + 1);
      }

      if (onChange) {
        onChange(newOtpValues.join(''));
      }
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !otpValues[index] && index > 0) {
      focusInput(index - 1);
    }
  };

  return (
      <Box display="flex" gap={1} justifyContent="center" mt={2}>
    {otpValues.map((value, index) => (
    <TextField
    key={index}
    inputRef={(el) => (inputsRef.current[index] = el)}
    value={value}
    onChange={(e) => handleChange(e, index)}
    onKeyDown={(e) => handleKeyDown(e, index)}
    slotProps={{
        htmlInput: {
        maxLength: 1,
        style: { textAlign: 'center', fontSize: '1.5rem', width: '3rem', padding: '0.5rem' },
        'aria-label': `OTP digit ${index + 1}`,
        },
    }}
    variant="outlined"
    />   
    ))}
  </Box>
  );
}
