export interface CompanyInfo {
  name: string;
  owners: string[];
  location: string;
  gstNumber: string;
  mobile: string;
  email: string;
  logo: string;
  visitCard: string;
}

export interface KapasKharidi {
  id: string;
  billNumber: string;
  farmerName: string;
  address: string;
  mobile: string;
  weight: number; // in maunds
  pricePerMaund: number;
  totalAmount: number;
  date: string;
  paymentStatus: 'pending' | 'paid' | 'partial';
}

export interface KapasSelling {
  id: string;
  billNumber: string;
  partyName: string;
  address: string;
  mobile: string;
  weightTons: number;
  pricePerTon: number;
  totalAmount: number;
  date: string;
  paymentStatus: 'pending' | 'paid' | 'partial';
}

export interface CottonBales {
  id: string;
  billNumber: string;
  partyName: string;
  address: string;
  mobile: string;
  quantity: number;
  pricePerBale: number;
  totalAmount: number;
  date: string;
  paymentStatus: 'pending' | 'paid' | 'partial';
}

export interface Payment {
  id: string;
  billId: string;
  billNumber: string;
  billType: 'kapas-kharidi' | 'kapas-selling' | 'cotton-bales';
  partyName: string;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  paymentDate: string;
  paymentMethod: 'cash' | 'bank' | 'upi' | 'cheque';
  notes?: string;
  status: 'pending' | 'paid' | 'partial';
}

export interface PaymentInstallment {
  id: string;
  paymentId: string;
  amount: number;
  date: string;
  method: 'cash' | 'bank' | 'upi' | 'cheque';
  reference?: string;
  notes?: string;
}

export interface DealerTransaction {
  id: string;
  dealerName: string;
  dealerMobile: string;
  dealerAddress: string;
  slipNumber: string;
  billNumber: string;
  kapasWeight: number; // in maunds
  pricePerMaund: number;
  totalAmount: number;
  date: string;
  paymentStatus: 'pending' | 'paid' | 'partial';
}

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  address: string;
  customerType: 'farmer' | 'party' | 'dealer';
  gstNumber?: string;
  creditLimit: number;
  currentBalance: number;
  totalTransactions: number;
  totalAmount: number;
  joinDate: string;
  lastTransactionDate?: string;
  status: 'active' | 'inactive';
  notes?: string;
}

export interface Kapashiya {
  id: string;
  billNumber: string;
  customerName: string;
  address: string;
  mobile: string;
  packages: {
    size: string;
    quantity: number;
    price: number;
    total: number;
  }[];
  totalAmount: number;
  date: string;
  paymentStatus: 'pending' | 'paid' | 'partial';
}