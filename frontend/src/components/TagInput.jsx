import CreatableSelect from 'react-select/creatable';
import { defaultTags } from '../utils/helpers';

const TagInput = ({ value = [], onChange, maxTags = 5 }) => {
  const tagOptions = defaultTags.map(tag => ({ value: tag, label: tag }));

  const handleChange = (selected) => {
    if (selected && selected.length > maxTags) return;
    onChange(selected ? selected.map(s => s.value) : []);
  };

  return (
    <div className="tags-input-wrapper">
      <CreatableSelect
        isMulti
        value={value.map(v => ({ value: v, label: v }))}
        onChange={handleChange}
        options={tagOptions}
        placeholder="Add tags (e.g., javascript, react)..."
        classNamePrefix="react-select"
        formatCreateLabel={(input) => `Add "${input}"`}
        noOptionsMessage={() => 'Type to create a tag'}
        styles={{
          control: (base) => ({ ...base, minHeight: 44 }),
          input: (base) => ({ ...base, color: '#F1F5F9' }),
          menuList: (base) => ({ ...base, maxHeight: 200 })
        }}
      />
    </div>
  );
};

export default TagInput;
