import React from 'react';
import { motion, useDragControls } from 'motion/react';
import { GripHorizontal } from 'lucide-react';

interface DraggableBlockProps {
  children: React.ReactNode;
  isEditMode: boolean;
  className?: string;
}

export const DraggableBlock: React.FC<DraggableBlockProps> = ({ children, isEditMode, className = '' }) => {
  const dragControls = useDragControls();

  if (!isEditMode) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      drag
      dragControls={dragControls}
      dragListener={false} // Only drag using the handle
      dragMomentum={false}
      className={`relative rounded-md ring-2 ring-amber-500/80 shadow-2xl overflow-hidden bg-white/60 backdrop-blur-md z-[100] ${className}`}
      style={{ touchAction: 'none' }}
      whileDrag={{ scale: 1.02, opacity: 0.9, zIndex: 999 }}
    >
      <div 
        className="absolute top-0 left-0 right-0 h-7 bg-amber-500/90 text-white cursor-move flex items-center justify-center border-b border-amber-600 shadow-sm hover:bg-amber-600 transition-colors z-[100]"
        onPointerDown={(e) => dragControls.start(e)}
        title="Drag to reposition"
      >
        <GripHorizontal className="w-5 h-5 drop-shadow-sm" />
      </div>
      <div className="mt-7 h-[calc(100%-1.75rem)] w-full overflow-hidden pointer-events-none opacity-60 grayscale-[30%]">
        {children}
      </div>
    </motion.div>
  );
};
