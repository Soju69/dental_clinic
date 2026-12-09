import { useEffect, useId, useRef, useState } from 'react';

export default function GlassSelect({ label, name, value, options, onChange, emptyLabel, className = '' }) {
  const id = useId();
  const menuId = `${id}-options`;
  const trigger = useRef(null);
  const menu = useRef(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const items = emptyLabel ? [{ value: '', label: emptyLabel }, ...options.map(text => ({ value: text, label: text }))]
    : options.map(text => ({ value: text, label: text }));
  const selected = Math.max(0, items.findIndex(item => item.value === value));

  function highlight(index) {
    const next = Math.max(0, Math.min(index, items.length - 1));
    setActive(next);
    const item = menu.current.children[next];
    const top = item.offsetTop;
    const bottom = top + item.offsetHeight;
    if (top < menu.current.scrollTop) menu.current.scrollTop = top;
    else if (bottom > menu.current.scrollTop + menu.current.clientHeight) {
      menu.current.scrollTop = bottom - menu.current.clientHeight;
    }
  }

  function positionMenu() {
    const rect = trigger.current.getBoundingClientRect();
    const viewport = window.visualViewport;
    const viewportBottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight;
    const viewportTop = viewport?.offsetTop ?? 0;
    const gap = 7;
    const below = viewportBottom - rect.bottom - gap;
    const above = rect.top - viewportTop - gap;
    const opensUp = below < 160 && above > below;
    const height = Math.min(290, Math.max(45, (opensUp ? above : below) - 6));
    Object.assign(menu.current.style, {
      left: `${rect.left}px`,
      width: `${rect.width}px`,
      maxHeight: `${height}px`,
      top: opensUp ? 'auto' : `${rect.bottom + gap}px`,
      bottom: opensUp ? `${window.innerHeight - rect.top + gap}px` : 'auto',
    });
  }

  useEffect(() => {
    if (!open) return;
    function reposition(event) {
      if (event.target !== menu.current) positionMenu();
    }
    window.addEventListener('scroll', reposition, true);
    window.addEventListener('resize', reposition);
    window.visualViewport?.addEventListener('resize', reposition);
    window.visualViewport?.addEventListener('scroll', reposition);
    return () => {
      window.removeEventListener('scroll', reposition, true);
      window.removeEventListener('resize', reposition);
      window.visualViewport?.removeEventListener('resize', reposition);
      window.visualViewport?.removeEventListener('scroll', reposition);
    };
  }, [open]);

  function show(index = selected) {
    positionMenu();
    menu.current.showPopover();
    setOpen(true);
    highlight(index);
  }

  function close() {
    menu.current.hidePopover();
    setOpen(false);
  }

  function choose(index) {
    onChange(items[index].value);
    close();
    trigger.current.focus({ preventScroll: true });
  }

  function handleKey(event) {
    const { key } = event;
    if (key === 'Tab') {
      if (open) close();
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' ', 'Escape'].includes(key) || (key === 'Escape' && !open)) return;
    event.preventDefault();
    event.stopPropagation();
    if (key === 'Escape') close();
    else if (!open) show(key === 'Home' ? 0 : key === 'End' ? items.length - 1 : selected);
    else if (key === 'Enter' || key === ' ') choose(active);
    else if (key === 'Home' || key === 'End') highlight(key === 'Home' ? 0 : items.length - 1);
    else highlight(active + (key === 'ArrowDown' ? 1 : -1));
  }

  return (
    <div className={`glass-field ${className}`}>
      <span className="glass-label" id={`${id}-label`}>{label}</span>
      {name && <input type="hidden" name={name} value={value} />}
      <button
        ref={trigger}
        type="button"
        role="combobox"
        className="glass-trigger"
        aria-labelledby={`${id}-label ${id}-value`}
        aria-expanded={open}
        aria-controls={menuId}
        aria-activedescendant={open ? `${menuId}-${active}` : undefined}
        onClick={() => open ? close() : show()}
        onKeyDown={handleKey}
      >
        <span id={`${id}-value`}>{items[selected].label}</span>
        <span className="glass-chevron" aria-hidden="true" />
      </button>
      <div
        ref={menu}
        popover="auto"
        id={menuId}
        role="listbox"
        aria-labelledby={`${id}-label`}
        className="glass-options"
        onToggle={event => {
          if (event.newState === 'closed') setOpen(false);
        }}
      >
        {items.map((item, index) => (
          <div
            key={item.value}
            id={`${menuId}-${index}`}
            role="option"
            aria-selected={value === item.value}
            className={index === active ? 'is-active' : undefined}
            onClick={() => choose(index)}
          >
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}
