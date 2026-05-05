import { create } from 'zustand';
import type {
  Screen,
  Recipient,
  Token,
  PayoutToken,
  Schedule,
  PrivatePaymentRequest,
  PrivatePaymentExecution,
  ViewingKeyRecord,
  UmbraNetwork,
} from '../types';

interface ToastState {
  message: string;
  visible: boolean;
}

interface VeilStore {
  // Navigation
  activeScreen: Screen;
  setActiveScreen: (screen: Screen) => void;

  // Toast
  toast: ToastState;
  showToast: (message: string) => void;
  hideToast: () => void;

  // Pay form
  payDescription: string;
  setPayDescription: (v: string) => void;
  payAmount: string;
  setPayAmount: (v: string) => void;
  payToken: Token;
  setPayToken: (v: Token) => void;
  payPrivate: boolean;
  setPayPrivate: (v: boolean) => void;
  payCustomerPhone: string;
  setPayCustomerPhone: (v: string) => void;
  umbraNetwork: UmbraNetwork;
  setUmbraNetwork: (v: UmbraNetwork) => void;
  lastPrivateRequest: PrivatePaymentRequest | null;
  setLastPrivateRequest: (v: PrivatePaymentRequest | null) => void;
  paymentExecutions: PrivatePaymentExecution[];
  upsertPaymentExecution: (execution: PrivatePaymentExecution) => void;
  viewingKeys: ViewingKeyRecord[];
  addViewingKey: (key: ViewingKeyRecord) => void;

  // Payroll form
  payrollSchedule: Schedule;
  setPayrollSchedule: (v: Schedule) => void;
  payrollDate: string;
  setPayrollDate: (v: string) => void;
  payrollTime: string;
  setPayrollTime: (v: string) => void;
  payrollToken: PayoutToken;
  setPayrollToken: (v: PayoutToken) => void;
  recipients: Recipient[];
  addRecipient: () => void;
  removeRecipient: (id: string) => void;
  updateRecipient: (id: string, field: keyof Omit<Recipient, 'id'>, value: string) => void;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export const useVeilStore = create<VeilStore>((set, get) => ({
  activeScreen: 'home',
  setActiveScreen: (screen) => set({ activeScreen: screen }),

  toast: { message: '', visible: false },
  showToast: (message) => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toast: { message, visible: true } });
    toastTimer = setTimeout(() => {
      set({ toast: { message: '', visible: false } });
    }, 2500);
  },
  hideToast: () => set({ toast: { message: '', visible: false } }),

  payDescription: '',
  setPayDescription: (v) => set({ payDescription: v }),
  payAmount: '',
  setPayAmount: (v) => set({ payAmount: v }),
  payToken: 'USDC',
  setPayToken: (v) => set({ payToken: v }),
  payPrivate: true,
  setPayPrivate: (v) => set({ payPrivate: v }),
  payCustomerPhone: '',
  setPayCustomerPhone: (v) => set({ payCustomerPhone: v }),
  umbraNetwork: 'devnet',
  setUmbraNetwork: (v) => set({ umbraNetwork: v }),
  lastPrivateRequest: null,
  setLastPrivateRequest: (v) => set({ lastPrivateRequest: v }),
  paymentExecutions: [],
  upsertPaymentExecution: (execution) =>
    set((state) => {
      const existing = state.paymentExecutions.findIndex(
        (item) => item.requestId === execution.requestId
      );
      if (existing === -1) {
        return { paymentExecutions: [execution, ...state.paymentExecutions] };
      }
      const next = [...state.paymentExecutions];
      next[existing] = execution;
      return { paymentExecutions: next };
    }),
  viewingKeys: [],
  addViewingKey: (key) =>
    set((state) => ({
      viewingKeys: [key, ...state.viewingKeys],
    })),

  payrollSchedule: 'Monthly',
  setPayrollSchedule: (v) => set({ payrollSchedule: v }),
  payrollDate: '2025-06-30',
  setPayrollDate: (v) => set({ payrollDate: v }),
  payrollTime: '09:00',
  setPayrollTime: (v) => set({ payrollTime: v }),
  payrollToken: 'USDC',
  setPayrollToken: (v) => set({ payrollToken: v }),

  recipients: [
    { id: '1', name: '', address: '', amount: '' },
    { id: '2', name: '', address: '', amount: '' },
  ],
  addRecipient: () => {
    const recipients = get().recipients;
    set({
      recipients: [
        ...recipients,
        { id: String(Date.now()), name: '', address: '', amount: '' },
      ],
    });
  },
  removeRecipient: (id) => {
    const recipients = get().recipients;
    if (recipients.length <= 1) return;
    set({ recipients: recipients.filter((r) => r.id !== id) });
  },
  updateRecipient: (id, field, value) => {
    set({
      recipients: get().recipients.map((r) =>
        r.id === id ? { ...r, [field]: value } : r
      ),
    });
  },
}));
