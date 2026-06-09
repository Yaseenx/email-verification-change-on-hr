import React, { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}

export const TagInput: React.FC<TagInputProps> = ({ tags, onChange, placeholder = "Type skill and press Enter" }) => {
  const [inputValue, setInputValue] = useState('');

  const addTag = () => {
    const trimmed = inputValue.trim();
    if (trimmed && !tags.includes(trimmed)) {
      const newTags = [...tags, trimmed];
      onChange(newTags);
      setInputValue('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    } else if (e.key === ',' || e.key === ';') {
      e.preventDefault();
      addTag();
    } else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
      // Remove last tag if input is empty
      const newTags = [...tags];
      newTags.pop();
      onChange(newTags);
    }
  };

  const removeTag = (indexToRemove: number) => {
    const newTags = tags.filter((_, index) => index !== indexToRemove);
    onChange(newTags);
  };

  return (
    <div className="w-full flex flex-col gap-2">
      {/* Input Field wrapper */}
      <div className="flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="input-premium flex-1"
        />
        <button
          type="button"
          onClick={addTag}
          className="px-3.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-xl text-sm transition-all flex items-center justify-center shrink-0 border border-slate-200/50 dark:border-slate-800"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Tags Display list */}
      <div className="flex flex-wrap gap-1.5 min-h-[36px] p-1.5 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/20 dark:bg-slate-950/20">
        <AnimatePresence>
          {tags.length === 0 ? (
            <span className="text-xs text-slate-400 dark:text-slate-500 self-center px-2">
              No skills added yet. Type and press enter.
            </span>
          ) : (
            tags.map((tag, idx) => (
              <motion.span
                key={tag}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.15 }}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-50 dark:bg-brand-950/20 border border-brand-100 dark:border-brand-900/40 text-brand-700 dark:text-brand-400 rounded-lg text-xs font-semibold"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(idx)}
                  className="p-0.5 rounded-full hover:bg-brand-100 dark:hover:bg-brand-950 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </motion.span>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default TagInput;
