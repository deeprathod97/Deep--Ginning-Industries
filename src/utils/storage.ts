import { KapasKharidi, KapasSelling, CottonBales } from '../types';
import { saveOfflineTransaction, isOnline } from './offlineStorage';

const STORAGE_KEYS = {
  KAPAS_KHARIDI: 'kapasKharidi',
  KAPAS_SELLING: 'kapasSelling',
  COTTON_BALES: 'cottonBales',
  DEALER_TRANSACTIONS: 'dealerTransactions',
  PAYMENTS: 'payments',
  PAYMENT_INSTALLMENTS: 'paymentInstallments',
  CUSTOMERS: 'customers',
  KAPASHIYA: 'kapashiya'
};

export const saveToLocalStorage = <T>(key: string, data: T[]): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    
    // If offline, save to offline storage for later sync
    if (!isOnline()) {
      saveOfflineTransaction(key, data).catch(console.error);
    }
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
    
    // Try to save to offline storage as fallback
    saveOfflineTransaction(key, data).catch(console.error);
  }
};

export const getFromLocalStorage = <T>(key: string): T[] => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to get from localStorage:', error);
    return [];
  }
};

export const generateBillNumber = (prefix: string): string => {
  const timestamp = Date.now().toString().slice(-6);
  return `${prefix}${timestamp}`;
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2
  }).format(amount);
};

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const exportToCSV = (data: any[], filename: string): void => {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(header => `"${row[header]}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const STORAGE_KEYS_EXPORT = STORAGE_KEYS;