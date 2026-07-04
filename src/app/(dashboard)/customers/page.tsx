"use client";
import toast from "react-hot-toast";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { CustomerTable } from "@/components/customers/CustomerTable";
import { WalletTopUpModal } from "@/components/customers/WalletTopUpModal";
import { WalletPassbookModal } from "@/components/customers/WalletPassbookModal";
import { customerService } from "@/services/customer-service";
import { walletService } from "@/services/wallet-service";
import { CustomerMasterResponse } from "@/types/api";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerMasterResponse[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [isPassbookOpen, setIsPassbookOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerMasterResponse | null>(null);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const data = await customerService.getCustomers();
      if (Array.isArray(data)) {
        setCustomers(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleOpenTopUp = (customer: CustomerMasterResponse) => {
    setSelectedCustomer(customer);
    setIsTopUpOpen(true);
  };

  const handleOpenPassbook = (customer: CustomerMasterResponse) => {
    setSelectedCustomer(customer);
    setIsPassbookOpen(true);
  };

  const handleSaveTopUp = async (amount: number, source: string, notes: string) => {
    if (!selectedCustomer) return;
    
    try {
      const response = await walletService.processTransaction({
        PublicId: selectedCustomer.PublicId!,
        TransactionType: "Credit",
        Amount: amount,
        Source: source,
        Notes: notes,
        CreatedBy: "Admin" // TODO: Replace with logged in user
      });

      if (!response.Success) {
        toast.error("Failed to Top Up: " + response.Message);
        throw new Error(response.Message);
      } else {
        toast.success(`Successfully added $${amount} to ${selectedCustomer.FirstName}'s wallet.`);
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to process Top Up");
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="Customers & E-Wallet" />
      
      <div className="p-5 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-100">Customers ({customers.length})</h1>
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-400">Loading customers...</div>
        ) : (
          <CustomerTable 
            customers={customers} 
            onViewWallet={handleOpenPassbook}
            onTopUp={handleOpenTopUp}
          />
        )}
      </div>

      <WalletTopUpModal 
        isOpen={isTopUpOpen}
        onClose={() => setIsTopUpOpen(false)}
        onSave={handleSaveTopUp}
        customer={selectedCustomer}
      />

      <WalletPassbookModal 
        isOpen={isPassbookOpen}
        onClose={() => setIsPassbookOpen(false)}
        customer={selectedCustomer}
      />
    </div>
  );
}
