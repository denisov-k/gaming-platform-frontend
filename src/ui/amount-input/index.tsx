import { useEffect, useState, type InputHTMLAttributes, type KeyboardEvent } from 'react';

interface AmountInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type' | 'inputMode'> {
  value: number;
  onValueChange: (value: number) => void;
  // Digits after the separator; 0 for whole numbers.
  decimals?: number;
}

// Keeps only digits and one decimal separator. The Russian keyboard types a
// comma, so it is read as a dot.
function sanitize(raw: string, decimals: number) {
  let text = raw.replace(/,/g, '.').replace(/[^\d.]/g, '');

  if (decimals === 0) {
    return text.replace(/\./g, '');
  }

  const dot = text.indexOf('.');

  if (dot !== -1) {
    text = text.slice(0, dot + 1) + text.slice(dot + 1).replace(/\./g, '').slice(0, decimals);
  }

  return text;
}

function parse(text: string) {
  const value = Number(text);
  return Number.isFinite(value) ? value : 0;
}

// A money amount field for phones: opens the digit keyboard (with a decimal
// separator when `decimals` > 0) and closes it on Enter / "Done".
//
// It is a text field rather than type="number": a number field rejects the
// comma that the decimal keypad shows in Russian, and resets half-typed values
// such as "10.".
export function AmountInput({ value, onValueChange, decimals = 2, onKeyDown, ...rest }: AmountInputProps) {
  const [text, setText] = useState(() => (Number.isFinite(value) ? String(value) : ''));

  // Follow outside changes of the value, but leave an empty or half-typed field
  // alone while it still means the same number.
  useEffect(() => {
    if (text !== '' && parse(text) !== value) {
      setText(Number.isFinite(value) ? String(value) : '');
    }
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      event.currentTarget.blur();
    }

    onKeyDown?.(event);
  };

  return (
    <input
      {...rest}
      type="text"
      inputMode={decimals > 0 ? 'decimal' : 'numeric'}
      enterKeyHint="done"
      autoComplete="off"
      value={text}
      onChange={(event) => {
        const next = sanitize(event.target.value, decimals);
        setText(next);
        onValueChange(parse(next));
      }}
      onKeyDown={handleKeyDown}
    />
  );
}
