import React, { useEffect, useRef, useState } from 'react';
import { Bot, GripVertical, LifeBuoy, MessageSquare, Send, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

interface ChatMsg {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  actionLabel?: string;
  actionRoute?: string;
}

const POSITION_STORAGE_KEY = 'soltwin_ai_widget_pos';

const FAQ_ANSWERS: {
  keywords: string[];
  answer: string;
  actionLabel?: string;
  actionRoute?: string;
}[] = [
  {
    keywords: ['quote', 'quotation', 'system', 'request', 'price', 'عرض', 'تسعير'],
    answer:
      'You can request a complete solar or monitoring system from Browse Companies → Request System. Multiple verified companies submit itemized EGP quotations with custom payment milestones for you to compare side-by-side.',
    actionLabel: 'Open My Requests',
    actionRoute: '/customer/requests',
  },
  {
    keywords: ['esp32', 'sensor', 'camera', 'ai', 'dust', 'telemetry', 'مراقبة', 'حساس'],
    answer:
      'ESP32 nodes transmit voltage, current, and temperature every 15 minutes, while ESP32-CAM captures 4 images daily. EfficientNetV2B1 classifies panels (Clean, Dusty, BirdDrop, PhysicalDamage), and Random Forest models detect sensor faults and predict energy yield.',
    actionLabel: 'Open Monitoring',
    actionRoute: '/customer/monitoring',
  },
  {
    keywords: ['consent', 'privacy', 'access', 'موافقة', 'صلاحية'],
    answer:
      'Partner companies cannot view your ESP32 telemetry or panel images without your explicit consent. You can approve, decline, or revoke Data Access Requests anytime under Monitoring System or Settings.',
    actionLabel: 'Manage Consents',
    actionRoute: '/customer/monitoring',
  },
  {
    keywords: ['pay', 'milestone', 'refund', 'invoice', 'دفع', 'فاتورة'],
    answer:
      'SolTwin supports online payments (Paymob / Fawry / InstaPay) and manual bank transfer receipt upload, aligned with company-defined milestones (Deposit, Delivery, Handover).',
    actionLabel: 'Go to Payments',
    actionRoute: '/customer/payments',
  },
];

const PARTNER_FAQ_ANSWERS: {
  keywords: string[];
  answer: string;
  actionLabel?: string;
  actionRoute?: string;
}[] = [
  {
    keywords: ['order', 'quote', 'quotation', 'pricing', 'milestone', 'طلب', 'عرض', 'تسعير'],
    answer:
      'Review incoming system requests and direct orders under Orders & Quotations, then submit itemized EGP pricing with custom payment milestones.',
    actionLabel: 'Open Partner Orders',
    actionRoute: '/partner/orders',
  },
  {
    keywords: ['product', 'catalog', 'sku', 'inventory', 'image', 'منتج', 'كتالوج'],
    answer:
      'Manage your company solar panels, inverters, batteries, and ESP32 hardware kits (including photos and stock state) under Products & Catalog.',
    actionLabel: 'Open Products Catalog',
    actionRoute: '/partner/products',
  },
  {
    keywords: ['esp32', 'sensor', 'camera', 'consent', 'telemetry', 'access', 'مراقبة', 'موافقة'],
    answer:
      'Per SolTwin privacy rules, ESP32 readings and ESP32-CAM findings unlock only after customer approval of a Data Access Request.',
    actionLabel: 'Monitoring Access Requests',
    actionRoute: '/partner/monitoring-access',
  },
  {
    keywords: ['commission', 'payout', 'settlement', 'complaint', 'support', 'عمولة', 'شكوى', 'دعم'],
    answer:
      'Check platform commission invoices and submit platform support complaints under Commissions & Complaints.',
    actionLabel: 'Open Commissions & Support',
    actionRoute: '/partner/commissions',
  },
];

function getDefaultPosition(): { x: number; y: number } {
  if (typeof window === 'undefined') return { x: 24, y: 24 };
  try {
    const saved = localStorage.getItem(POSITION_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as { x?: number; y?: number };
      if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
        return {
          x: Math.max(12, Math.min(window.innerWidth - 150, parsed.x)),
          y: Math.max(12, Math.min(window.innerHeight - 64, parsed.y)),
        };
      }
    }
  } catch {
    // ignore storage parse failures
  }
  const bottomOffset = window.innerWidth < 768 ? 88 : 28;
  return {
    x: Math.max(12, window.innerWidth - 160),
    y: Math.max(12, window.innerHeight - 56 - bottomOffset),
  };
}

export const ChatbotWidget: React.FC = () => {
  const { currentUser, language } = useApp();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [position, setPosition] = useState<{ x: number; y: number }>(getDefaultPosition);
  const [dragging, setDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'm0',
      sender: 'bot',
      text:
        language === 'ar'
          ? 'مرحباً! أنا مساعد SolTwin الذكي. اسألني عن عروض الأسعار، مراقبة ESP32، تحليل الصور بالذكاء الاصطناعي، أو الدفع.'
          : 'Hello! I am the SolTwin AI Assistant (FR-10). Ask me about system quotations, ESP32 monitoring, AI diagnostics, data consent, or escalate to human support.',
    },
  ]);

  useEffect(() => {
    const clampToViewport = () => {
      const box = containerRef.current?.getBoundingClientRect();
      const width = box?.width || (open ? 360 : 136);
      const height = box?.height || (open ? 440 : 44);
      setPosition((prev) => ({
        x: Math.max(12, Math.min(window.innerWidth - width - 12, prev.x)),
        y: Math.max(12, Math.min(window.innerHeight - height - 12, prev.y)),
      }));
    };
    clampToViewport();
    window.addEventListener('resize', clampToViewport);
    return () => window.removeEventListener('resize', clampToViewport);
  }, [open]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const state = dragStateRef.current;
      if (!state.active) return;

      const dx = e.clientX - state.startX;
      const dy = e.clientY - state.startY;
      if (!state.moved && Math.hypot(dx, dy) > 5) {
        state.moved = true;
        setDragging(true);
      }
      if (!state.moved) return;

      const box = containerRef.current?.getBoundingClientRect();
      const width = box?.width || (open ? 360 : 136);
      const height = box?.height || (open ? 440 : 44);
      const nextX = Math.max(12, Math.min(window.innerWidth - width - 12, state.originX + dx));
      const nextY = Math.max(12, Math.min(window.innerHeight - height - 12, state.originY + dy));
      setPosition({ x: nextX, y: nextY });
    };

    const onPointerUp = () => {
      const state = dragStateRef.current;
      if (!state.active) return;
      state.active = false;
      setDragging(false);
      if (state.moved) {
        try {
          setPosition((latest) => {
            localStorage.setItem(POSITION_STORAGE_KEY, JSON.stringify(latest));
            return latest;
          });
        } catch {
          // ignore storage write failures
        }
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [open]);

  const isPortalRoute =
    pathname.startsWith('/customer') ||
    pathname.startsWith('/partner') ||
    pathname.startsWith('/technician');
  const isAllowedRole =
    currentUser?.userType === 'Customer' || currentUser?.userType === 'CompanyUser';
  if (!isPortalRoute || !currentUser || !isAllowedRole) return null;

  const isPartner = currentUser.userType === 'CompanyUser';
  const faqList = isPartner ? PARTNER_FAQ_ANSWERS : FAQ_ANSWERS;
  const quickChips = isPartner
    ? ['Order quotations', 'Products catalog', 'Monitoring consent']
    : ['Compare quotations', 'ESP32 AI monitoring', 'Human support'];

  const startDrag = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if ((e.target as HTMLElement).closest('button[data-no-drag="true"]')) return;
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      originX: position.x,
      originY: position.y,
    };
  };

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: ChatMsg = { id: `u-${Date.now()}`, sender: 'user', text: trimmed };
    const lower = trimmed.toLowerCase();
    const matched = faqList.find((f) => f.keywords.some((k) => lower.includes(k)));
    const botMsg: ChatMsg = matched
      ? {
          id: `b-${Date.now()}`,
          sender: 'bot',
          text: matched.answer,
          actionLabel: matched.actionLabel,
          actionRoute: matched.actionRoute,
        }
      : {
          id: `b-${Date.now()}`,
          sender: 'bot',
          text: isPartner
            ? 'This inquiry is outside automated FAQ scope. Open Commissions & Complaints to submit a tracked partner support request.'
            : 'This inquiry is outside automated FAQ scope. Let me connect you directly to Platform Human Support so you can open a tracked ticket.',
          actionLabel: isPartner ? 'Open Partner Support' : 'Contact Human Support',
          actionRoute: isPartner ? '/partner/commissions' : '/customer/support',
        };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  return (
    <div
      ref={containerRef}
      style={{ left: `${position.x}px`, top: `${position.y}px`, touchAction: 'none' }}
      className="fixed z-40 select-none"
    >
      {open ? (
        <div className="w-80 sm:w-96 bg-[#FDFCF9] border border-[#E5DFD3] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[460px]">
          <div
            onPointerDown={startDrag}
            title="Drag to move"
            className={`bg-[#314B3A] text-white px-4 py-3 flex items-center justify-between ${
              dragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <div className="flex items-center gap-2">
              <GripVertical className="w-3.5 h-3.5 opacity-70 shrink-0" />
              <Bot className="w-4 h-4 shrink-0" />
              <div>
                <div className="text-xs font-semibold">SolTwin AI Assistant</div>
                <div className="text-[10px] text-white/75">Platform Guidance &amp; Human Escalation</div>
              </div>
            </div>
            <button
              type="button"
              data-no-drag="true"
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-3 space-y-2.5 overflow-y-auto flex-1 bg-white select-text">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[#314B3A] text-white'
                      : 'bg-[#F5F2EA] text-[#1D241E] border border-[#E5DFD3]'
                  }`}
                >
                  {m.text}
                </div>
                {m.actionLabel && m.actionRoute && (
                  <button
                    onClick={() => {
                      navigate(m.actionRoute!);
                      setOpen(false);
                    }}
                    className="mt-1 text-[11px] font-semibold text-[#314B3A] underline"
                  >
                    {m.actionLabel} →
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="px-3 py-2 bg-[#F7F5EE] border-t border-[#E5DFD3] flex flex-wrap gap-1.5">
            {quickChips.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="text-[10px] px-2 py-1 rounded-lg bg-white border border-[#E5DFD3] hover:bg-[#ECE7DA]"
              >
                {q}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-2.5 bg-white border-t border-[#E5DFD3] flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask SolTwin AI..."
              className="flex-1 text-xs px-3 py-2 rounded-xl border border-[#E5DFD3] bg-[#FDFCF9] focus:outline-none focus:border-[#314B3A]"
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-[#314B3A] text-white hover:bg-[#253A2C]"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onPointerDown={startDrag}
          onClick={() => {
            if (!dragStateRef.current.moved) setOpen(true);
          }}
          title="Drag to move or click to open AI Help"
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-[#314B3A] text-white shadow-lg hover:bg-[#253A2C] text-xs font-medium ${
            dragging ? 'cursor-grabbing scale-105' : 'cursor-grab'
          } transition-transform`}
        >
          <GripVertical className="w-3.5 h-3.5 opacity-75" />
          <MessageSquare className="w-4 h-4" />
          <span className="hidden sm:inline">AI Help</span>
          <LifeBuoy className="w-3.5 h-3.5 opacity-80" />
        </button>
      )}
    </div>
  );
};
