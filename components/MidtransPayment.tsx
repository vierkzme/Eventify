import React, { useState, useEffect } from 'react';
import { SpinnerIcon, QrisIcon } from './ui/Icons';
import { Transaction } from '../types';

interface MidtransPaymentProps {
    transaction: Transaction;
    eventName: string;
    isVerifyingPayment: boolean;
    onTimeout: () => void;
}

const formatCurrency = (value: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);

const MidtransPayment: React.FC<MidtransPaymentProps> = ({ transaction, eventName, isVerifyingPayment, onTimeout }) => {
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (isVerifyingPayment || !transaction.expiryDate) return;

    const calculateTimeLeft = () => {
        const difference = +new Date(transaction.expiryDate!) - +new Date();
        return difference > 0 ? Math.floor(difference / 1000) : 0;
    }
    
    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      const remaining = calculateTimeLeft();
      setTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(timer);
        onTimeout();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [transaction.expiryDate, isVerifyingPayment, onTimeout]);


  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const qrData = `Event: ${eventName}, Price: ${formatCurrency(transaction.totalPrice)}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrData)}`;

  if (isVerifyingPayment) {
    return (
      <div className="flex flex-col items-center justify-center text-center space-y-4 min-h-[350px]">
        <SpinnerIcon className="h-12 w-12 text-blue-500" />
        <p className="mt-4 font-semibold text-lg">Memverifikasi Pembayaran...</p>
        <p className="text-sm text-slate-500">Mohon tunggu sebentar. Jangan tutup jendela ini.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center text-center space-y-4">
      {/* Header-like section */}
      <div className="w-full text-center pb-4 border-b dark:border-slate-700">
        <p className="text-sm text-slate-500">Total Pembayaran</p>
        <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{formatCurrency(transaction.totalPrice)}</p>
        <div className={`mt-2 text-sm rounded-full px-3 py-1 inline-flex items-center ${timeLeft > 60 ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300' : 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300'}`}>
            <span>Selesaikan pembayaran dalam</span>
            <span className="font-semibold ml-1.5">{minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}</span>
        </div>
      </div>
      
      {/* QR Code section */}
      <div className="pt-4">
        <p className="font-semibold">Bayar dengan QRIS</p>
        <p className="text-sm text-slate-500 mt-1">Scan kode QR di bawah ini dengan aplikasi pembayaran Anda.</p>
        <div className="mt-4 p-4 bg-white rounded-lg shadow-inner inline-block">
            <img src={qrCodeUrl} alt="QRIS Payment Code" className="w-48 h-48" />
        </div>
        <QrisIcon className="mx-auto mt-2" />
      </div>
    </div>
  );
};

export default MidtransPayment;