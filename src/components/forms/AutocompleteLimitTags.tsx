// MUI Imports
import type { ReactNode } from 'react';

// Components Imports
import type { AutocompleteProps } from '@mui/material/Autocomplete';

import { Checkbox, Chip, ListItemText } from '@mui/material';

import CustomAutocomplete from '@core/components/mui/Autocomplete';
import CustomTextField from '@core/components/mui/TextField';

interface AutocompleteLimitTagsProps<T> {
  value: T[];
  onChange: (value: T[]) => void;
  options: T[];
  label?: string;
  limitTags?: number;
  getOptionLabel: (option: T) => string;
  placeholder?: string;
  renderTags?: AutocompleteProps<T, true, false, false>['renderTags'];
  disabled?: boolean;
  size?: 'small' | 'medium';
  error?: boolean;
  helperText?: ReactNode;
  showCheckbox?: boolean;
  [key: string]: any;
}

function AutocompleteLimitTags<T>({
  value,
  onChange,
  options,
  label,
  limitTags = 2,
  getOptionLabel,
  placeholder,
  renderTags,
  disabled,
  size = 'small',
  error,
  helperText,
  showCheckbox,
  ...rest
}: AutocompleteLimitTagsProps<T>) {
  return (
    <CustomAutocomplete
      multiple
      limitTags={limitTags}
      options={options}
      getOptionLabel={getOptionLabel}
      disabled={disabled}
      size={size}
      onChange={(_, value) => onChange(value)}
      value={value || []}
      renderInput={params => (
        <CustomTextField {...params} label={label} placeholder={placeholder} error={error} helperText={helperText} />
      )}
      renderTags={
        renderTags ||
        ((tagValue, getTagProps) => {
          const visibleTags = tagValue.slice(0, limitTags);
          const extraCount = tagValue.length - visibleTags.length;

          return [
            ...visibleTags.map((option, index) => {
              const tagProps = getTagProps({ index });
              const { key, ...chipProps } = tagProps;

              return <Chip key={key} label={getOptionLabel(option)} {...chipProps} size="small" />;
            }),
            extraCount > 0 && (
              <span
                key="more"
                style={{
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                +{extraCount}
              </span>
            ),
          ];
        })
      }
      renderOption={(props, option, { selected }) => {
        const key = (option as any)?._id ?? JSON.stringify(option);

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { key: _unused, ...rest } = props;

        return (
          <li key={key} {...rest}>
            {showCheckbox && <Checkbox checked={selected} style={{ marginRight: 8 }} size="small" />}
            <ListItemText primary={getOptionLabel(option)} />
          </li>
        );
      }}
      {...rest}
    />
  );
}

export default AutocompleteLimitTags;
