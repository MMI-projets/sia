import "./authFields.css";

export default function AuthTextField({
  id,
  name,
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  autoComplete,
  required = false,
  hideLabel = false,
  className = "",
  wrapperClassName = "",
  inputWrapClassName = "",
  labelClassName = "",
  ariaLabel,
}) {
  const inputClassName = ["form-input", className].filter(Boolean).join(" ");
  const fieldClassName = ["form-field", "auth-field", wrapperClassName].filter(Boolean).join(" ");
  const computedLabelClassName = [
    hideLabel ? "auth-field-label auth-field-label--visually-hidden" : "auth-field-label",
    labelClassName,
  ]
    .filter(Boolean)
    .join(" ");
  const fieldInputWrapClassName = ["form-input-wrap", "auth-field-input-wrap", inputWrapClassName]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={fieldClassName}>
      <label htmlFor={id} className={computedLabelClassName}>
        {label}
      </label>
      <div className={fieldInputWrapClassName}>
        <input
          id={id}
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          required={required}
          className={inputClassName}
          aria-label={ariaLabel}
        />
      </div>
    </div>
  );
}
