"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Iti } from "intl-tel-input";
import "intl-tel-input/styles";
import {
  formatNationalNumber,
  getPhonePlaceholder,
  getPhoneValidationMessage,
} from "@/lib/phone-input";
import { cn, validatePhone } from "@/lib/utils";

const PREFERRED_COUNTRIES = [
  "tg",
  "bj",
  "ci",
  "sn",
  "bf",
  "ml",
  "ne",
  "gh",
  "ng",
  "fr",
] as const;

export type PhoneValue = {
  e164: string;
  nationalNumber: string;
  dialCode: string;
  isValid: boolean;
  validationMessage: string | null;
};

export type IntlPhoneInputProps = {
  id?: string;
  value?: string;
  onChange?: (phone: PhoneValue) => void;
  disabled?: boolean;
  className?: string;
  invalid?: boolean;
  initialCountry?: string;
  showValidationMessage?: boolean;
};

function buildE164(dialCode: string, nationalNumber: string): string {
  const digits = nationalNumber.replace(/[\s\-.()]/g, "").replace(/^0+/, "");
  if (!dialCode || !digits) return "";
  return `+${dialCode}${digits}`;
}

function buildPhoneValue(
  dialCode: string,
  nationalNumber: string
): PhoneValue {
  const e164 = buildE164(dialCode, nationalNumber);
  const isValid = validatePhone(e164);
  return {
    e164,
    nationalNumber,
    dialCode,
    isValid,
    validationMessage: getPhoneValidationMessage(e164, nationalNumber),
  };
}

export function IntlPhoneInputField({
  id,
  value,
  onChange,
  disabled = false,
  className,
  invalid = false,
  initialCountry = "tg",
  showValidationMessage = true,
}: IntlPhoneInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const itiRef = useRef<Iti | null>(null);
  const onChangeRef = useRef(onChange);
  const generatedId = useId();
  const [validationMessage, setValidationMessage] = useState<string | null>(null);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;

    let destroyed = false;
    let emit: (() => void) | null = null;
    let updatePlaceholder: (() => void) | null = null;
    let handleInput: (() => void) | null = null;
    let handleCountryChange: (() => void) | null = null;

    const init = async () => {
      const { default: intlTelInput } = await import("intl-tel-input");
      if (destroyed || !inputRef.current) return;

      const iti = intlTelInput(input, {
        initialCountry: initialCountry as (typeof PREFERRED_COUNTRIES)[number],
        countryOrder: [...PREFERRED_COUNTRIES],
        separateDialCode: true,
        countrySearch: true,
        countryNameLocale: "fr",
        containerClass: "iti-rossignol w-full",
      });
      itiRef.current = iti;

      updatePlaceholder = () => {
        const iso2 = iti.getSelectedCountry()?.iso2 ?? initialCountry;
        input.placeholder = getPhonePlaceholder(iso2);
      };

      emit = () => {
        const selected = iti.getSelectedCountry();
        const dialCode = selected?.dialCode ?? "";
        const nationalNumber = input.value.trim();
        const phone = buildPhoneValue(dialCode, nationalNumber);
        setValidationMessage(phone.validationMessage);
        onChangeRef.current?.(phone);
      };

      handleInput = () => {
        const formatted = formatNationalNumber(input.value);
        if (input.value !== formatted) {
          input.value = formatted;
        }
        emit?.();
      };

      handleCountryChange = () => {
        updatePlaceholder?.();
        emit?.();
      };

      input.addEventListener("input", handleInput);
      input.addEventListener("countrychange", handleCountryChange);

      await iti.promise;
      if (destroyed) return;

      updatePlaceholder();

      if (value) {
        iti.setNumber(value);
        const formatted = formatNationalNumber(input.value);
        if (input.value !== formatted) {
          input.value = formatted;
        }
      }
      emit();
    };

    void init();

    return () => {
      destroyed = true;
      if (handleInput) input.removeEventListener("input", handleInput);
      if (handleCountryChange) {
        input.removeEventListener("countrychange", handleCountryChange);
      }
      itiRef.current?.destroy();
      itiRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCountry]);

  useEffect(() => {
    const container = wrapperRef.current?.querySelector(".iti");
    if (!container) return;
    container.classList.toggle(
      "iti-rossignol--invalid",
      invalid || !!validationMessage
    );
  }, [invalid, validationMessage]);

  useEffect(() => {
    const iti = itiRef.current;
    if (!iti || value === undefined) return;
    const current = buildE164(
      iti.getSelectedCountry()?.dialCode ?? "",
      inputRef.current?.value ?? ""
    );
    if (value && value !== current) {
      iti.setNumber(value);
      const input = inputRef.current;
      if (input) {
        const formatted = formatNationalNumber(input.value);
        if (input.value !== formatted) {
          input.value = formatted;
        }
      }
    }
  }, [value]);

  useEffect(() => {
    itiRef.current?.setDisabled(disabled);
  }, [disabled]);

  return (
    <div ref={wrapperRef} className={cn("w-full", className)}>
      <input
        ref={inputRef}
        id={id ?? generatedId}
        type="tel"
        disabled={disabled}
        placeholder={getPhonePlaceholder(initialCountry)}
        className="iti__tel-input"
        autoComplete="tel"
      />
      {showValidationMessage && validationMessage && (
        <p className="mt-1.5 text-sm text-destructive" role="alert">
          {validationMessage}
        </p>
      )}
    </div>
  );
}