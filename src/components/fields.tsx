import { WarningCircleIcon } from '@phosphor-icons/react';
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

interface Shell {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
}

export function FieldError({ id, children }: { id: string; children?: string }) {
  return children ? <p id={id} className="mt-1.5 flex items-center gap-1.5 text-[0.95rem] font-medium text-danger"><WarningCircleIcon size={18} weight="fill" aria-hidden="true" className="flex-none" />{children}</p> : null;
}

const describe = ({ id, hint, error }: Shell) => [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

function FieldShell({ id, label, hint, error, optional, children }: Shell & { children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold">{label}{optional && <span className="ms-1.5 font-normal text-ink-3">(اختياري)</span>}</label>
      {hint && <p id={`${id}-hint`} className="-mt-1 mb-2 text-[0.95rem] text-ink-2">{hint}</p>}
      {children}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

export function TextField({ id, label, hint, error, optional, className = '', ...input }: Shell & Omit<InputHTMLAttributes<HTMLInputElement>, 'id'>) {
  const shell = { id, label, hint, error, optional };
  return <FieldShell {...shell}><input id={id} className={`field ${className}`} aria-invalid={Boolean(error)} aria-describedby={describe(shell)} {...input} /></FieldShell>;
}

export function AreaField({ id, label, hint, error, optional, className = '', ...input }: Shell & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'>) {
  const shell = { id, label, hint, error, optional };
  return <FieldShell {...shell}><textarea id={id} className={`field ${className}`} aria-invalid={Boolean(error)} aria-describedby={describe(shell)} {...input} /></FieldShell>;
}

export function SelectField({ id, label, hint, error, optional, children, ...input }: Shell & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'>) {
  const shell = { id, label, hint, error, optional };
  return <FieldShell {...shell}><select id={id} className="field" aria-invalid={Boolean(error)} aria-describedby={describe(shell)} {...input}>{children}</select></FieldShell>;
}

interface ChoicesProps extends Shell {
  options: string[];
  value: string[];
  multi?: boolean;
  onChange: (value: string[]) => void;
}

/** Radio or checkbox group drawn as chips. */
export function Choices({ id, label, hint, error, optional, options, value, multi = false, onChange }: ChoicesProps) {
  return (
    <fieldset id={id} aria-describedby={describe({ id, label, hint, error })}>
      <legend className="mb-2 font-semibold">{label}{optional && <span className="ms-1.5 font-normal text-ink-3">(اختياري)</span>}</legend>
      {hint && <p id={`${id}-hint`} className="-mt-1.5 mb-2 text-[0.95rem] text-ink-2">{hint}</p>}
      <div className="flex flex-wrap gap-2.5">
        {options.map((option) => {
          const checked = value.includes(option);
          return (
            <label key={option} className="chip">
              <input
                className="sr-only" type={multi ? 'checkbox' : 'radio'} name={id} value={option} checked={checked}
                onChange={() => onChange(multi ? (checked ? value.filter((v) => v !== option) : [...value, option]) : [option])}
              />
              {option}
            </label>
          );
        })}
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </fieldset>
  );
}
