import { Link } from 'react-router-dom';
import { Bot } from 'lucide-react';
import { useUI } from "../../context/useUI.js";
export function FloatingAICopilotButton() {
  const { currentView } = useUI();
  if (['AI_COPILOT', 'BOOKING', 'HOME'].includes(currentView)) return null;
  return <Link to="/ai-support" className="print:hidden fixed bottom-24 lg:bottom-6 right-4 z-30 inline-flex items-center gap-2 rounded-full bg-teal-800 text-white px-4 py-3 shadow-lg text-sm font-medium"><Bot size={20} /><span>Ask for help</span></Link>;
}
export default FloatingAICopilotButton;
