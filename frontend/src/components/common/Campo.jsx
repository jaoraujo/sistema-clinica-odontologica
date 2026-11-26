export default function Campo({
  id,
  label,
  erro,
  className = '',
  as = 'input',
  required = true,
  children,
  ...props
}) {
  const somenteLeitura = props.readOnly || props.disabled

  return (
    <div className={`lume-field ${className}`}>
      <label htmlFor={id}>
        {label}
        {required && !somenteLeitura && <span> *</span>}
      </label>

      {as === 'select' ? (
        <select id={id} name={id} className="lume-input" {...props}>
          {children}
        </select>
      ) : as === 'textarea' ? (
        <textarea id={id} name={id} className="lume-input lume-textarea" {...props} />
      ) : (
        <input id={id} name={id} className="lume-input" {...props} />
      )}

      {erro && <p id={`${id}-erro`} className="lume-field-error">{erro}</p>}
    </div>
  )
}
