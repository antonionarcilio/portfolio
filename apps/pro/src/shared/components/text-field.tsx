'use client';

import { useId, type ComponentProps, type ReactNode, type Ref } from 'react';

import { FieldFrame } from '@/shared/components/field-frame';
import { IconOrAnimated, type IconSource } from '@/shared/components/icon-or-animated';
import { fieldBoxVariants } from '@/shared/variants/field-box-variants';

type FieldLabelCasing = NonNullable<ComponentProps<typeof FieldFrame>['label']['casing']>;

type TextFieldProps = {
  name: string;
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  type?: 'text' | 'email' | 'url' | 'tel';
  /** Teclado virtual; sem ele, segue o `type`. `numeric` para valores só com números. */
  inputMode?: 'text' | 'email' | 'url' | 'tel' | 'numeric';
  autoComplete?: string;
  required?: boolean;
  hint?: string;
  errorMessage?: string;
  /** Ícone de 16px à esquerda, dentro da caixa (campos do chat de contato). */
  icon?: IconSource;
  /** Controle à esquerda, dentro da caixa e antes do texto (ex.: seletor de moeda do chat de contato). */
  prefix?: ReactNode;
  labelCasing?: FieldLabelCasing;
  /** "(opcional)" ao lado do rótulo quando `required` é falso. */
  optionalText?: string;
  autoFocus?: boolean;
  /** Igual ao teto do schema que valida o campo. */
  maxLength?: number;
  /** Bloqueia a edição sem tirar o campo do foco nem da leitura (ex.: enquanto o valor é verificado). */
  readOnly?: boolean;
  /** Acesso ao `input` — ex.: a máscara de valor reposiciona o cursor depois de inserir separadores. */
  inputRef?: Ref<HTMLInputElement>;
};

const INPUT_MODE_BY_TYPE = { text: 'text', email: 'email', url: 'url', tel: 'tel' } as const;

/**
 * Campo de uma linha do Figma (`text-field`). `errorMessage` ativa o estado de erro e é lido por
 * leitores de tela via `aria-describedby`. Com `icon` ou `prefix`, a caixa vira um wrapper (`focus-within`
 * cobre o foco) e o `input` fica transparente ao lado deles.
 * @example <TextField name="name" label="Seu nome" value={name} placeholder="Como podemos chamar você?" onChange={setName} required />
 */
export function TextField({
  name,
  label,
  value,
  placeholder,
  onChange,
  type = 'text',
  inputMode,
  autoComplete,
  required = false,
  hint,
  errorMessage,
  icon,
  prefix,
  labelCasing,
  optionalText,
  autoFocus,
  maxLength,
  readOnly,
  inputRef,
}: TextFieldProps) {
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  const hasHint = Boolean(hint ?? errorMessage);
  const hasLeading = Boolean(icon ?? prefix);
  const boxClass = fieldBoxVariants({ status: errorMessage ? 'error' : 'regular', withIcon: hasLeading });

  const input = (
    <input
      ref={inputRef}
      id={inputId}
      name={name}
      type={type}
      inputMode={inputMode ?? INPUT_MODE_BY_TYPE[type]}
      value={value}
      placeholder={placeholder}
      autoComplete={autoComplete}
      required={required}
      autoFocus={autoFocus}
      maxLength={maxLength}
      readOnly={readOnly}
      aria-busy={readOnly || undefined}
      aria-invalid={errorMessage ? true : undefined}
      aria-describedby={hasHint ? hintId : undefined}
      onChange={(event) => onChange(event.target.value)}
      className={
        hasLeading
          ? 'min-w-0 flex-1 bg-transparent placeholder:text-alpha-black-60 focus-visible:outline-none'
          : boxClass
      }
    />
  );

  return (
    <FieldFrame
      label={{ text: label, htmlFor: inputId, required, casing: labelCasing, optionalText }}
      hintId={hintId}
      hint={hint}
      errorMessage={errorMessage}
    >
      {hasLeading ? (
        <div className={boxClass}>
          {prefix}
          {icon && <IconOrAnimated icon={icon} sizePixels={16} trigger="controlled" className="opacity-60" />}
          {input}
        </div>
      ) : (
        input
      )}
    </FieldFrame>
  );
}
