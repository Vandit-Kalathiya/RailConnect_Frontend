import { Link } from 'react-router-dom';
import { TrainFront, ArrowLeft, Ticket, Shield, MapPin } from 'lucide-react';
import { VIEW_TO_PATH } from "../../../context/navigation.js";
export function AuthLayout({ children, title, subtitle, badgeText = 'Your RailConnect account', backView = 'HOME', cardMaxWidth = 'max-w-md' }) {
  return <div className="dark min-h-dvh bg-[#07151c] text-slate-100 flex flex-col">
    <header className="rc-page-shell py-6 flex justify-between items-center"><Link to={VIEW_TO_PATH[backView] || '/'} className="inline-flex items-center gap-2 text-sm text-slate-300"><ArrowLeft size={17} /> Back to RailConnect</Link><TrainFront size={25} className="text-teal-300" /></header>
    <main className="rc-page-shell flex-1 grid lg:grid-cols-2 gap-12 items-center py-8 sm:py-12">
      <section className="hidden lg:block max-w-lg"><p className="rc-eyebrow mb-6">YOUR NEXT CHAPTER, BY RAIL</p><h2 className="text-5xl font-semibold tracking-tight leading-tight">Every journey.<br /><span className="text-teal-300">All together.</span></h2><p className="text-slate-400 text-lg mt-5 leading-relaxed">Keep your plans close, your tickets ready, and your next destination in sight.</p><div className="space-y-5 mt-10">{[{ icon: Ticket, text: 'Your bookings in one place' }, { icon: MapPin, text: 'Journey and PNR status at a glance' }, { icon: Shield, text: 'Account and device security controls' }].map(({ icon: Icon, text }) => <p key={text} className="flex items-center gap-3 text-sm text-slate-300"><Icon size={19} className="text-teal-300" />{text}</p>)}</div></section>
      <section className={`w-full ${cardMaxWidth} mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6`}><header><p className="text-xs text-teal-300 mb-3">{badgeText}</p>{title && <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>}{subtitle && <p className="text-sm text-slate-400 mt-2 leading-relaxed">{subtitle}</p>}</header>{children}</section>
    </main><footer className="rc-page-shell py-6 text-xs text-slate-500">RailConnect · A simpler way to be on your way.</footer>
  </div>;
}
export default AuthLayout;
