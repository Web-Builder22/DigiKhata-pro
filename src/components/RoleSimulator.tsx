import { UserRole } from '../types';
import { Shield, Sparkles } from 'lucide-react';

interface RoleSimulatorProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  lang: 'en' | 'ur';
}

export default function RoleSimulator({ currentRole, onRoleChange, lang }: RoleSimulatorProps) {
  const roles: { value: UserRole; labelEn: string; labelUr: string; descEn: string; descUr: string; color: string }[] = [
    {
      value: 'Owner',
      labelEn: 'Owner',
      labelUr: 'مالک (Owner)',
      descEn: 'Full financial metrics & system resets',
      descUr: 'کھاتے پر مکمل اختیار',
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900'
    },
    {
      value: 'Manager',
      labelEn: 'Manager',
      labelUr: 'مینیجر (Manager)',
      descEn: 'CRUD clients, stock, invoices. No resets',
      descUr: 'نیا گاہک، اسٹاک اور بل بنا سکتے ہیں',
      color: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-400 dark:border-sky-900'
    },
    {
      value: 'Employee',
      labelEn: 'Employee',
      labelUr: 'ملازم (Employee)',
      descEn: 'Udhaar entries & cash-ins only. Read stock',
      descUr: 'صرف ادھار اور وصول رقم لکھ سکتے ہیں',
      color: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900'
    }
  ];

  return (
    <div className="p-4 rounded-xl border border-dashed border-emerald-300 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-950/5 mb-6">
      <div className="flex items-center gap-2 mb-3 text-emerald-800 dark:text-emerald-400 font-semibold text-sm">
        <Shield id="roles-shield" className="h-4 w-4" />
        <span>{lang === 'en' ? 'SaaS Role Simulator' : 'عہدہ تبدیل کریں (اندرونی تجربہ)'}</span>
        <span className="flex items-center gap-1 text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
          <Sparkles className="h-2.5 w-2.5" /> Simulation
        </span>
      </div>
      
      <p className="text-xs text-gray-500 dark:text-zinc-400 mb-3.5 leading-relaxed">
        {lang === 'en' 
          ? "Switch roles to live-test DigiKhata's fine-grained security policies on forms and dashboard analytics."
          : "ادارے کے مختلف عہدوں کے مطابق کھاتے کے حقوق کو لائیو چیک کرنے کے لیے عہدہ تبدیل کریں"
        }
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {roles.map((r) => {
          const isActive = currentRole === r.value;
          return (
            <button
              key={r.value}
              onClick={() => onRoleChange(r.value)}
              className={`flex flex-col items-start p-3 rounded-lg border text-left transition-all ${
                isActive 
                  ? `${r.color} ring-2 ring-emerald-500 font-medium scale-[1.01]` 
                  : 'bg-white dark:bg-zinc-900 border-gray-200 dark:border-zinc-800 hover:border-gray-300 dark:hover:border-zinc-700 text-gray-700 dark:text-zinc-300'
              }`}
            >
              <span className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                {lang === 'en' ? r.labelEn : r.labelUr}
              </span>
              <span className="text-[10px] text-gray-400 dark:text-zinc-500 mt-1 leading-snug">
                {lang === 'en' ? r.descEn : r.descUr}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
