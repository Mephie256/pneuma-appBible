'use client';

import { useState, useRef, useEffect } from 'react';
import { Bold, Italic, Type, Minus, Plus } from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  defaultColor?: 'red' | 'blue' | 'black';
  minHeight?: string;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = 'Enter text...',
  defaultColor = 'black',
  minHeight = '150px'
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [fontSize, setFontSize] = useState(16);

  useEffect(() => {
    if (editorRef.current && value !== editorRef.current.innerHTML) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  const changeFontSize = (increment: number) => {
    const newSize = Math.max(10, Math.min(32, fontSize + increment));
    setFontSize(newSize);
    if (editorRef.current) {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
        // Apply font size to selected text
        execCommand('fontSize', '7');
        const fontElements = editorRef.current.querySelectorAll('font[size="7"]');
        fontElements.forEach((element) => {
          (element as HTMLElement).removeAttribute('size');
          (element as HTMLElement).style.fontSize = `${newSize}px`;
        });
      } else {
        // No selection - apply font size to entire editor
        editorRef.current.style.fontSize = `${newSize}px`;
      }
    }
  };

  const applyColor = (color: string) => {
    execCommand('foreColor', color);
  };

  const colorOptions = [
    { name: 'Black', value: '#000000' },
    { name: 'Red', value: '#DC2626' },
    { name: 'Blue', value: '#2563EB' },
    { name: 'Green', value: '#16A34A' }
  ];

  const defaultColorValue = {
    red: '#DC2626',
    blue: '#2563EB',
    black: '#000000'
  }[defaultColor];

  useEffect(() => {
    if (editorRef.current && !value) {
      editorRef.current.style.color = defaultColorValue;
    }
  }, [defaultColorValue]);

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="bg-gray-50 border-b border-gray-300 p-2 flex items-center gap-2 flex-wrap">
        {/* Font Size Controls */}
        <div className="flex items-center gap-1 border-r border-gray-300 pr-2">
          <button
            type="button"
            onClick={() => changeFontSize(-2)}
            className="p-1.5 hover:bg-gray-200 rounded transition-colors"
            title="Decrease font size"
          >
            <Minus size={16} />
          </button>
          <span className="text-sm font-medium min-w-[2rem] text-center">{fontSize}px</span>
          <button
            type="button"
            onClick={() => changeFontSize(2)}
            className="p-1.5 hover:bg-gray-200 rounded transition-colors"
            title="Increase font size"
          >
            <Plus size={16} />
          </button>
        </div>

        {/* Text Formatting */}
        <div className="flex items-center gap-1 border-r border-gray-300 pr-2">
          <button
            type="button"
            onClick={() => execCommand('bold')}
            className="p-1.5 hover:bg-gray-200 rounded transition-colors font-bold"
            title="Bold"
          >
            <Bold size={16} />
          </button>
          <button
            type="button"
            onClick={() => execCommand('italic')}
            className="p-1.5 hover:bg-gray-200 rounded transition-colors italic"
            title="Italic"
          >
            <Italic size={16} />
          </button>
        </div>

        {/* Color Options */}
        <div className="flex items-center gap-1">
          <Type size={16} className="text-gray-500" />
          {colorOptions.map((color) => (
            <button
              key={color.value}
              type="button"
              onClick={() => applyColor(color.value)}
              className="w-6 h-6 rounded border-2 border-gray-300 hover:border-gray-500 transition-colors"
              style={{ backgroundColor: color.value }}
              title={color.name}
            />
          ))}
        </div>
      </div>

      {/* Editor Content */}
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        className="p-3 outline-none overflow-auto"
        style={{ 
          minHeight,
          color: defaultColorValue,
          fontSize: `${fontSize}px`
        }}
        data-placeholder={placeholder}
        suppressContentEditableWarning
      />

      <style jsx>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #9CA3AF;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}
