import React, { ReactNode, useState } from "react";
import { Check } from "lucide-react";
import { boolean } from "zod";


interface dataInfo {
  id: string;
  label: string;
  isSelected : boolean;
}

const Data: dataInfo[] = [];

interface UseCheckBoxPors {
  size?: "sm" | "md"; // Button size
  variant?: "primary" | "outline"; // Button variant
  checkData : dataInfo[];
  onChange?: (masterKey : number,selectId: string , isSelected : boolean) => void;
  groupKey? : number
}

const CellMemberCheckBox: React.FC<UseCheckBoxPors> = ({
  size = "md",
  variant = "primary",
  checkData,
  onChange,
  groupKey = 0
}) => {
  
  const [isSelected, setIsSelected] = useState(false);
  const toggleCheck = (key: number, id: string, isSelected: boolean) => {
    setIsSelected(isSelected);
    if (onChange) onChange(key , id , isSelected);
  };
  
  return (
    <div className="w-full p-1">
      {/* 칩 컨테이너 */}
      <div className="flex flex-wrap gap-2.5">
        {checkData.map((checkInfo) => {
          const isSelected = checkInfo.isSelected;
          
          return (
            <button
              key={checkInfo.id}
              type="button"
              onClick={() => toggleCheck(groupKey, checkInfo.id , isSelected)}
              className={`
                group flex items-center justify-center gap-2 px-5 py-2.5 
                rounded-full border transition-all duration-200 text-sm font-medium
                ${
                  isSelected
                    ? "bg-brand-500 border text-white shadow-md" 
                    : "bg-gray-200 dark:bg-white/10 border-transparent text-black dark:text-white hover:border-primary/50"
                }
              `}
            >
              {/* 체크 아이콘 (선택 시에만 노출) */}
              {isSelected && (
                <Check 
                  size={16} 
                  strokeWidth={3} 
                  className="animate-in zoom-in duration-200" 
                />
              )}
              
              <span>{checkInfo.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CellMemberCheckBox;