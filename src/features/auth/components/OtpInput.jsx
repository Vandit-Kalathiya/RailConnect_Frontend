import React, { useRef, useEffect } from 'react';

export const OtpInput = ({ length = 6, value = '', onChange, disabled = false, autoFocus = true }) => {
  const inputsRef = useRef([]);

  const digits = value.split('').concat(Array(Math.max(0, length - value.length)).fill(''));

  useEffect(() => {
    if (autoFocus && inputsRef.current[0]) {
      inputsRef.current[0].focus();
    }
  }, [autoFocus]);

  const handleChange = (index, e) => {
    const val = e.target.value;
    // Allow only numeric digits
    const cleaned = val.replace(/\D/g, '');

    if (!cleaned) {
      // Empty input
      const newDigits = [...digits];
      newDigits[index] = '';
      onChange(newDigits.join(''));
      return;
    }

    if (cleaned.length > 1) {
      // Paste into single input
      handlePaste(index, cleaned);
      return;
    }

    const newDigits = [...digits];
    newDigits[index] = cleaned[0];
    const finalVal = newDigits.join('');
    onChange(finalVal);

    // Auto-advance to next input
    if (index < length - 1 && cleaned) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        inputsRef.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (index, text) => {
    const numbers = text.replace(/\D/g, '').slice(0, length);
    if (!numbers) return;

    const newDigits = [...digits];
    for (let i = 0; i < numbers.length; i++) {
      if (index + i < length) {
        newDigits[index + i] = numbers[i];
      }
    }

    const finalVal = newDigits.join('');
    onChange(finalVal);

    const nextIndex = Math.min(length - 1, index + numbers.length);
    inputsRef.current[nextIndex]?.focus();
  };

  const onPasteEvent = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text/plain');
    handlePaste(0, pastedData);
  };

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-3 my-2" onPaste={onPasteEvent}>
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => (inputsRef.current[i] = el)}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          value={digits[i] || ''}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          disabled={disabled}
          aria-label={`Digit ${i + 1} of ${length}`}
          className={`w-11 h-13 sm:w-12 sm:h-14 text-center font-mono font-extrabold text-lg sm:text-xl rounded-xl bg-slate-900 border transition-all text-white focus:outline-none ${
            digits[i]
              ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-950/30 text-blue-300'
              : 'border-slate-700/80 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        />
      ))}
    </div>
  );
};

export default OtpInput;
