export type Screen = 'home' | 'pay' | 'payroll';

export type Token = 'USDC' | 'SOL' | 'USDG';

export type PayoutToken = 'USDC' | 'SOL' | 'Fiat (NGN)';

export type Schedule = 'Weekly' | 'Monthly' | 'Bi-Weekly';

export interface Recipient {
  id: string;
  name: string;
  address: string;
  amount: string;
}

export interface Transaction {
  id: string;
  icon: string;
  name: string;
  meta: string;
  isPrivate: boolean;
  amount: string;
  isPositive: boolean;
  time: string;
}

export type UmbraNetwork = 'devnet' | 'mainnet';

export interface PrivateMintOption {
  symbol: string;
  mint: string;
  decimals: number;
}

export interface PrivatePaymentRequest {
  id: string;
  amount: string;
  mint: string;
  symbol: string;
  label: string;
  merchantAddress: string;
  merchantShieldAddress: string;
  network: UmbraNetwork;
  uri: string;
  createdAt: number;
  nfcEnabled?: boolean;
}

export interface PrivatePaymentExecution {
  requestId: string;
  senderAddress: string;
  queueSignature?: string;
  callbackSignature?: string;
  claimSignatures?: string[];
  status: 'idle' | 'processing' | 'success' | 'failed';
  error?: string;
  completedAt?: number;
}

export interface ViewingKeyRecord {
  requestId: string;
  mint: string;
  scope: 'master' | 'mint' | 'monthly';
  value: string;
  createdAt: number;
}
