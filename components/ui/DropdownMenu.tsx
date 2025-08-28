

import React, { useState, useRef, useEffect } from 'react';

const DropdownMenuContext = React.createContext({
  open: false,
  setOpen: (open: boolean) => {},
});

const DropdownMenu: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <DropdownMenuContext.Provider value={{ open, setOpen }}>
      <div ref={menuRef} className="relative inline-block text-left">
        {children}
      </div>
    </DropdownMenuContext.Provider>
  );
};

const DropdownMenuTrigger: React.FC<{children: React.ReactNode, asChild?: boolean}> = ({ children, asChild }) => {
  const { open, setOpen } = React.useContext(DropdownMenuContext);
  
  const handleClick = (e: React.MouseEvent) => {
      setOpen(!open);
  }

  if (asChild && React.isValidElement(children)) {
    // The child's props are not known at compile time.
    // We cast them to a type that includes an optional onClick handler and can be spread.
    const childProps = children.props as { onClick?: (e: React.MouseEvent) => void; [key: string]: any };
    const childOnClick = childProps.onClick;

    // Use type assertion to bypass TypeScript's strict checking for cloneElement
    return React.cloneElement(children as React.ReactElement<any>, {
      onClick: (e: React.MouseEvent) => {
        handleClick(e);
        if (childOnClick) {
          childOnClick(e);
        }
      },
    } as any);
  }

  return <div onClick={handleClick}>{children}</div>;
};

const DropdownMenuContent: React.FC<{children: React.ReactNode, className?: string}> = ({ children, className }) => {
  const { open } = React.useContext(DropdownMenuContext);
  if (!open) return null;

  return (
    <div className={`absolute right-0 mt-2 w-56 origin-top-right rounded-md bg-white dark:bg-slate-900 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-10 border border-slate-200 dark:border-slate-800 ${className}`}>
      <div className="py-1">
        {children}
      </div>
    </div>
  );
};

const DropdownMenuItem: React.FC<{children: React.ReactNode, onSelect?: () => void, className?: string}> = ({ children, onSelect, className }) => {
  const { setOpen } = React.useContext(DropdownMenuContext);
  return (
    <button
      onClick={() => {
        onSelect?.();
        setOpen(false);
      }}
      className={`flex items-center w-full px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 ${className}`}
    >
      {children}
    </button>
  );
};


export { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem };