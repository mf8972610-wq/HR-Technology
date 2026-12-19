import { motion, useDragControls } from 'motion/react';
import { X, Minus, Square, Maximize2 } from 'lucide-react';
import { useDesktopStore, AppId } from '../store/desktopStore';
import { cn } from '../lib/utils';
import { useState, ReactNode } from 'react';

interface WindowProps {
  id: AppId;
  title: string;
  icon: ReactNode;
  children: ReactNode;
  defaultSize?: { width: number; height: number };
}

export function Window({ id, title, icon, children, defaultSize = { width: 600, height: 400 } }: WindowProps) {
  const { windows, closeApp, minimizeApp, focusApp, activeWindowId } = useDesktopStore();
  const windowState = windows[id] || { isOpen: false, isMinimized: false, zIndex: 1 };
  const isActive = activeWindowId === id;
  const [isMaximized, setIsMaximized] = useState(false);
  const dragControls = useDragControls();

  if (!windowState.isOpen || windowState.isMinimized) return null;

  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0, y: 30 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.95, opacity: 0, y: 30 }}
      transition={{ type: 'spring', damping: 20, stiffness: 200 }}
      drag={!isMaximized}
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      onMouseDown={() => focusApp(id)}
      style={{
        zIndex: windowState.zIndex,
        width: isMaximized ? '100%' : defaultSize.width,
        height: isMaximized ? 'calc(100% - 48px)' : defaultSize.height,
        top: isMaximized ? 0 : '10%',
        left: isMaximized ? 0 : '15%',
        position: 'absolute',
      }}
      className={cn(
        "flex flex-col rounded-xl overflow-hidden border shadow-2xl transition-shadow duration-300 pointer-events-auto",
        isActive ? "border-white/20 shadow-white/5" : "border-white/10 shadow-black/80 blur-[0.5px]",
        "bg-[#1a1b1e]/90 backdrop-blur-3xl"
      )}
    >
      {/* Header (Drag Handle) */}
      <motion.div 
        className={cn(
          "flex items-center justify-between px-3 py-2.5 select-none cursor-default active:cursor-grabbing",
          isActive ? "bg-white/5" : "bg-transparent"
        )}
        onPointerDown={(e) => {
          if (!isMaximized) {
            dragControls.start(e);
          }
        }}
        onDoubleClick={() => setIsMaximized(!isMaximized)}
      >
        <div className="flex items-center gap-2">
          <div className="text-white/60">{icon}</div>
          <span className="text-sm font-medium text-white/80">{title}</span>
        </div>
        
        <div className="flex items-center gap-1">
          <button 
            onClick={(e) => { e.stopPropagation(); minimizeApp(id); }}
            className="p-1.5 rounded-md hover:bg-white/10 text-white/40 hover:text-white transition-colors cursor-pointer"
          >
            <Minus size={14} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); setIsMaximized(!isMaximized); }}
            className="p-1.5 rounded-md hover:bg-white/10 text-white/40 hover:text-white transition-colors cursor-pointer"
          >
            {isMaximized ? <Square size={12} /> : <Maximize2 size={12} />}
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); closeApp(id); }}
            className="p-1.5 rounded-md hover:bg-red-500/80 text-white/40 hover:text-white transition-colors cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      </motion.div>

      {/* Body */}
      <div className="flex-1 overflow-auto bg-black/40">
        {children}
      </div>
    </motion.div>
  );
}
