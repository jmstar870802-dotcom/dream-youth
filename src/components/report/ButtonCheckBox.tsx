import React, { ReactNode } from "react";
import { Check } from "lucide-react";


interface UseCheckBoxPors {
  size?: "sm" | "md"; // Button size
  variant?: "primary" | "outline"; // Button variant
  id?: string;
  label?: string;
  checked?: boolean;
  onChange?: (checked : boolean) => void;
}

const ButtonCheckBox: React.FC<UseCheckBoxPors> = ({
  id,
  size = "md",
  variant = "primary",
  label,
  checked,
  onChange,
}) => {
  
  return (
        <button
            type="button"
            
            className={` group flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border transition-all duration-200 text-sm font-medium
              ${
                checked
                  ? "bg-brand-500 border text-white shadow-md" 
                  : "bg-gray-200 dark:bg-white/10 border-transparent text-black dark:text-white hover:border-primary/50"
              }
            `}
          >
            {/* 체크 아이콘 (선택 시에만 노출) */}
            {checked && (
              <Check 
                id={id}
                size={16} 
                strokeWidth={3} 
                className="animate-in zoom-in duration-200" 
              />
            )}
            
            <span>{label}</span>
        </button>
  );
};

export default ButtonCheckBox;