import { useEffect, useState } from 'react';

export function FormField({ label, name, required, helperText, error, children, className = '' }) {
  return (
    <div className={`mb-5 ${className}`}>
      <label htmlFor={name} className="flex items-center gap-1.5 mb-1.5 text-sm font-semibold text-foreground">
        {label}
        {required && <span className="text-red-500" aria-hidden="true">*</span>}
      </label>
      <div className="relative">{children}</div>
      {helperText && <p className="mt-1.5 text-xs text-muted-foreground">{helperText}</p>}
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function FormInput({ id, name, value, onChange, type = 'text', placeholder, disabled, required, error, helperText, label, className = '' }) {
  return (
    <FormField label={label} required={required} helperText={helperText} error={error} name={id || name}>
      <input
        id={id || name}
        name={name}
        type={type}
        value={value || ''}
        onChange={onChange}
        disabled={disabled}
        required={required}
        placeholder={placeholder}
        className={`block w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-foreground shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:text-muted-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:pointer-events-none ${error ? 'border-red-500 focus-visible:ring-red-500' : 'border-white/60'} ${className}`}
      />
    </FormField>
  );
}

export function FormTextarea({ id, name, value, onChange, rows = 4, placeholder, disabled, required, error, helperText, label, className = '' }) {
  return (
    <FormField label={label} required={required} helperText={helperText} error={error} name={id || name}>
      <textarea
        id={id || name}
        name={name}
        value={value || ''}
        onChange={onChange}
        rows={rows}
        disabled={disabled}
        required={required}
        placeholder={placeholder}
        className={`block w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-foreground shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${error ? 'border-red-500 focus-visible:ring-red-500' : 'border-white/60'} ${className}`}
      />
    </FormField>
  );
}

export function FormSelect({ id, name, value, onChange, placeholder, disabled, required, error, helperText, label, options, className = '' }) {
  return (
    <FormField label={label} required={required} helperText={helperText} error={error} name={id || name}>
      <select
        id={id || name}
        name={name}
        value={value || ''}
        onChange={onChange}
        disabled={disabled}
        required={required}
        className={`block w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-foreground shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${error ? 'border-red-500 focus-visible:ring-red-500' : 'border-white/60'} ${className}`}
      >
        {placeholder && <option value="" disabled hidden>{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </FormField>
  );
}

export function FormCheckbox({ id, name, checked, onChange, label, disabled, required, error, helperText, className = '' }) {
  return (
    <div className={`mb-4 ${className}`}>
      <div className="flex items-center gap-2">
        <input
          id={id || name}
          name={name}
          type="checkbox"
          checked={checked === true}
          onChange={onChange}
          disabled={disabled}
          required={required}
          className={`rounded border-white/60 text-blue-600 focus:ring-blue-500 ${error ? 'border-red-500' : ''}`}
        />
        <label className="text-sm text-foreground cursor-pointer" htmlFor={id || name}>
          {label}{required && <span className="ml-1 text-red-500" aria-hidden="true">*</span>}
        </label>
      </div>
      {helperText && <p className="mt-1.5 text-xs text-muted-foreground">{helperText}</p>}
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function FormSwitch({ id, name, checked, onChange, label, disabled, className = '' }) {
  return (
    <div className={`mb-5 flex items-center gap-3 ${className}`}>
      <input
        id={id || name}
        name={name}
        type="checkbox"
        checked={checked === true}
        onChange={onChange}
        disabled={disabled}
        className="peer h-5 w-5 shrink-0 rounded-full border-white/60 bg-transparent focus:ring-0 focus-visible:outline-none after:absolute after:left-[2px] after:top-[2px] after:rounded-full after:h-4 after:w-4 after:border-white after:bg-current after:transition-all after:peer-checked:right-1 after:peer-checked:translate-x-full after:peer-checked:bg-white disabled:peer-cursor-not-allowed disabled:peer-opacity-50"
      />
      <label className="text-sm font-medium text-foreground cursor-pointer" htmlFor={id || name}>
        {label}
      </label>
    </div>
  );
}

export function FileUpload({ id, name, onChange, accept = 'image/*', maxSize, label, helperText, error, multiple = false, required = false, className = '' }) {
  const [preview, setPreview] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [fileError, setFileError] = useState('');

  useEffect(() => () => {
    preview.forEach((url) => URL.revokeObjectURL(url));
  }, [preview]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const acceptedTypes = accept.split(',').map((item) => item.trim().toLowerCase());
    const invalidType = files.find((file) => !acceptedTypes.some((acceptedType) => (
      acceptedType === '*/*'
      || (acceptedType.endsWith('/*') && file.type.startsWith(acceptedType.slice(0, -1)))
      || acceptedType === file.type.toLowerCase()
      || acceptedType.startsWith('.') && file.name.toLowerCase().endsWith(acceptedType)
    )));
    if (invalidType) {
      setFileError(`Unsupported file type: ${invalidType.name}`);
      e.target.value = '';
      return;
    }

    const oversizedFile = maxSize && files.find((file) => file.size > maxSize * 1024 * 1024);
    if (oversizedFile) {
      setFileError(`${oversizedFile.name} exceeds the ${maxSize} MB limit.`);
      e.target.value = '';
      return;
    }

    const nextFiles = multiple ? [...selectedFiles, ...files] : files.slice(0, 1);
    setSelectedFiles(nextFiles);
    setPreview(nextFiles.map((file) => URL.createObjectURL(file)));
    setFileError('');
    onChange(nextFiles);
    e.target.value = '';
  };

  return (
    <div className={`mb-5 ${className}`}>
      <label htmlFor={id || name} className="flex items-center gap-1.5 mb-1.5 text-sm font-semibold text-foreground">
        {label}
        {required && <span className="text-red-500" aria-hidden="true">*</span>}
      </label>
      <div className="relative">
        <label htmlFor={id || name} className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-white/60 bg-white/50 px-6 py-4 hover:border-blue-500 hover:bg-blue-50 transition-colors cursor-pointer text-center">
          <input
            id={id || name}
            name={name}
            type="file"
            accept={accept}
            multiple={multiple}
            onChange={handleFileChange}
            className="sr-only"
          />
          <svg className="mb-2 h-6 w-6 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          <span className="text-sm text-muted-foreground">Click to upload</span>
          {helperText && <p className="text-xs text-muted-foreground">{helperText}</p>}
        </label>
        {preview.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {preview.map((url, i) => (
              <div key={i} className="relative">
                <img src={url} alt="Preview" className="h-24 w-24 rounded-lg object-cover border border-white/60" />
                <button type="button" onClick={() => { const nextFiles = selectedFiles.filter((_, j) => j !== i); setSelectedFiles(nextFiles); setPreview(nextFiles.map((file) => URL.createObjectURL(file))); onChange(nextFiles); }} className="absolute top-1 right-1 rounded-full bg-red-600 p-1 text-white hover:bg-red-700 transition-colors" aria-label={`Remove ${selectedFiles[i]?.name || 'file'}`}>
                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            ))}
          </div>
        )}
        {(error || fileError) && <p className="mt-1.5 text-xs text-red-600">{error || fileError}</p>}
      </div>
    </div>
  );
}
