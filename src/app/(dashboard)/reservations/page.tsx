"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronDown,
  Plus,
  Users,
  CalendarDays,
  Check,
  AlertCircle,
  Bell
} from "lucide-react";
import { cn } from "@/lib/utils";
import { reservationService } from "@/services/reservation-service";
import {
  FloorMasterResponse,
  TableMasterResponse,
  CustomerMasterResponse,
  ReservationMasterResponse
} from "@/types/api";

import ReservationDetails from "@/components/reservations/ReservationDetails";
import ReservationTimeline from "@/components/reservations/ReservationTimeline";
import ReservationDrawer from "@/components/reservations/ReservationDrawer";
import { Header } from "@/components/layout/Header";

export default function ReservationsPage() {
  // State for data
  const [floors, setFloors] = useState<FloorMasterResponse[]>([]);
  const [tables, setTables] = useState<TableMasterResponse[]>([]);
  const [customers, setCustomers] = useState<CustomerMasterResponse[]>([]);
  const [reservations, setReservations] = useState<ReservationMasterResponse[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);

  // Loading & UI States
  const [loading, setLoading] = useState(true);
  const [activeFloorId, setActiveFloorId] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);

  // Read-only Details View State (matches Image 1!)
  const [viewingReservation, setViewingReservation] = useState<any | null>(null);

  // Drawer Open States (for adding/changing table)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReservation, setEditingReservation] = useState<ReservationMasterResponse | null>(null);

  // Form Focus States for formatted display
  const [paxFocused, setPaxFocused] = useState(false);
  const [dateFocused, setDateFocused] = useState(false);
  const [timeFocused, setTimeFocused] = useState(false);
  const [depositFocused, setDepositFocused] = useState(false);

  // Form States
  const [formCustomerId, setFormCustomerId] = useState<string>("");
  const [formTableId, setFormTableId] = useState<string>("");
  const [formDate, setFormDate] = useState<string>("");
  const [formStartTime, setFormStartTime] = useState<string>("12:00");
  const [formEndTime, setFormEndTime] = useState<string>("14:00");
  const [formPaxCount, setFormPaxCount] = useState<number>(5);
  const [formDeposit, setFormDeposit] = useState<number>(60);
  const [formStatus, setFormStatus] = useState<string>("Confirmed");
  const [formNote, setFormNote] = useState<string>("");
  const [formPaymentMethodId, setFormPaymentMethodId] = useState<string>("1");
  const [formCardNumber, setFormCardNumber] = useState<string>("");

  // Customer Input Fields (Editable for both creation/linking)
  const [newCustomerTitle, setNewCustomerTitle] = useState("Mr");
  const [newCustomerFirstName, setNewCustomerFirstName] = useState("Joyce");
  const [newCustomerLastName, setNewCustomerLastName] = useState("Watson");
  const [newCustomerPhone, setNewCustomerPhone] = useState("+1 (123) 123 4654");
  const [newCustomerEmail, setNewCustomerEmail] = useState("watsonjoyce112@gmail.com");

  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // Initialize selected date to today
  useEffect(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    setSelectedDate(`${yyyy}-${mm}-${dd}`);
    setFormDate(`${yyyy}-${mm}-${dd}`);
  }, []);

  // Fetch all dependencies on load
  const fetchData = async () => {
    setLoading(true);
    try {
      const floorsData = await reservationService.getFloors();
      setFloors(floorsData);

      if (floorsData.length > 0 && activeFloorId === null) {
        const firstFloor = floorsData.find(f => f.FloorName.includes("1st")) || floorsData[0];
        setActiveFloorId(firstFloor.FloorId || null);
      }

      const tablesData = await reservationService.getTables();
      setTables(tablesData);

      const customersData = await reservationService.getCustomers();
      setCustomers(customersData);

      const dateToFetch = selectedDate || new Date().toISOString().split("T")[0];
      const reservationsData = await reservationService.getReservations("", dateToFetch);
      setReservations(reservationsData);

      const pmData = await reservationService.getPaymentMethods();
      setPaymentMethods(pmData);
      if (pmData.length > 0) {
        setFormPaymentMethodId(pmData[0].PaymentMethodId.toString());
      }

      const paymentsData = await reservationService.getPayments();
      setPayments(paymentsData);
    } catch (error) {
      console.error("Failed to load reservation dashboard data:", error);
      showToast("error", "Failed to sync dashboard with database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedDate) {
      fetchData();
    }
  }, [selectedDate]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Helper: parse SQL time (HH:MM:SS) or decimal to number
  const parseTimeToDecimal = (timeStr: string): number => {
    if (!timeStr) return 12;
    const clean = timeStr.trim().split(" ")[0];
    const parts = clean.split(":");
    const hour = parseInt(parts[0], 10) || 0;
    const min = parseInt(parts[1], 10) || 0;
    return hour + min / 60;
  };

  // Format YYYY-MM-DD to DD. MM. YYYY for high fidelity mockup display
  const getFormattedDateStr = (dateStr: string) => {
    if (!dateStr) return "28. 03. 2024";
    const parts = dateStr.split("-");
    if (parts.length === 3) {
      return `${parts[2]}. ${parts[1]}. ${parts[0]}`;
    }
    return dateStr;
  };

  // Format HH:MM to 12-hour AM/PM with spacing e.g., "03 : 18 PM"
  const getFormattedTimeStr = (tStr: string) => {
    if (!tStr) return "03 : 18 PM";
    const parts = tStr.split(":");
    let hour = parseInt(parts[0], 10) || 0;
    const min = parts[1] || "00";
    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12;
    hour = hour ? hour : 12; // 0 becomes 12
    return `${hour.toString().padStart(2, '0')} : ${min.substring(0, 2)} ${ampm}`;
  };

  // Open Drawer for Add
  const handleOpenAddModal = () => {
    setEditingReservation(null);
    setFormCustomerId("");

    // Choose first table of selected floor
    const floorTables = tables.filter(t => t.FloorId === activeFloorId);
    setFormTableId(floorTables[0]?.TableId?.toString() || "");

    setFormDate(selectedDate);
    setFormStartTime("15:18");
    setFormEndTime("17:18");
    setFormPaxCount(5);
    setFormDeposit(60);
    setFormStatus("Confirmed");
    setFormNote("");

    // Autofill with Watson Joyce details from mockup
    setNewCustomerTitle("Mr");
    setNewCustomerLastName("Watson");
    setNewCustomerFirstName("Joyce");
    setNewCustomerPhone("+1 (123) 123 4654");
    setNewCustomerEmail("watsonjoyce112@gmail.com");

    if (paymentMethods.length > 0) {
      setFormPaymentMethodId(paymentMethods[0].PaymentMethodId.toString());
    } else {
      setFormPaymentMethodId("8");
    }
    setFormCardNumber("4111 2364 4546 4546");

    setIsModalOpen(true);
  };

  // Open Drawer for Edit / Change Table
  const handleOpenEditModal = (res: any) => {
    setEditingReservation(res);
    setFormCustomerId(res.CustomerId?.toString() || "");
    setFormTableId(res.TableId?.toString() || "");

    if (res.ReservationDate) {
      const dateParts = res.ReservationDate.split("T")[0];
      setFormDate(dateParts);
    }

    let start = "12:00";
    let end = "14:00";
    const timeStr = res.ReservationTime || "";
    if (timeStr.includes(" - ")) {
      const parts = timeStr.split(" - ");
      start = parts[0].substring(0, 5);
      end = parts[1].substring(0, 5);
    } else {
      start = timeStr.substring(0, 5);
      const decimalStart = parseTimeToDecimal(start);
      const decimalEnd = decimalStart + 2;
      const endH = Math.floor(decimalEnd);
      const endM = Math.round((decimalEnd - endH) * 60);
      end = `${endH.toString().padStart(2, '0')}:${endM.toString().padStart(2, '0')}`;
    }

    setFormStartTime(start);
    setFormEndTime(end);
    setFormPaxCount(res.PaxCount || 5);
    setFormDeposit(Number(res.DepositAmount) || 0);
    setFormStatus(res.Status || "Confirmed");
    setFormNote(res.CustomerNote || "");

    const customer = customers.find(c => c.CustomerId === res.CustomerId);
    if (customer) {
      setNewCustomerTitle(customer.Title || "Mr");
      setNewCustomerLastName(customer.LastName || "");
      setNewCustomerFirstName(customer.FirstName || "");
      setNewCustomerPhone(customer.PhoneNumber || "");
      setNewCustomerEmail(customer.Email || "");
    }

    const payment = payments.find(p => p.ReservationId === res.ReservationId);
    if (payment) {
      setFormPaymentMethodId(payment.PaymentMethodId?.toString() || "8");
      setFormCardNumber(payment.CardNumber || "");
    } else {
      if (paymentMethods.length > 0) {
        setFormPaymentMethodId(paymentMethods[0].PaymentMethodId.toString());
      } else {
        setFormPaymentMethodId("8");
      }
      setFormCardNumber("");
    }

    setIsModalOpen(true);
  };

  // Handle Save
  const handleSaveReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let finalCustomerId = formCustomerId ? parseInt(formCustomerId, 10) : null;
      let customerToUpdate = null;

      if (finalCustomerId) {
        customerToUpdate = customers.find(c => c.CustomerId === finalCustomerId);
      } else {
        const existingCustByPhone = customers.find(c => c.PhoneNumber === newCustomerPhone);
        if (existingCustByPhone && existingCustByPhone.CustomerId) {
          finalCustomerId = existingCustByPhone.CustomerId;
          customerToUpdate = existingCustByPhone;
        }
      }

      if (customerToUpdate) {
        if (customerToUpdate.PublicId) {
          await reservationService.updateCustomer(customerToUpdate.PublicId, {
            Title: newCustomerTitle,
            FirstName: newCustomerFirstName,
            LastName: newCustomerLastName,
            PhoneNumber: newCustomerPhone,
            Email: newCustomerEmail
          });
        }
      } else {
        const newCustomer = await reservationService.addCustomer({
          Title: newCustomerTitle,
          FirstName: newCustomerFirstName,
          LastName: newCustomerLastName,
          PhoneNumber: newCustomerPhone,
          Email: newCustomerEmail
        });

        if (newCustomer && newCustomer.CustomerId) {
          finalCustomerId = newCustomer.CustomerId;
        } else {
          showToast("error", "Failed to register customer.");
          return;
        }
      }

      const freshCustomers = await reservationService.getCustomers();
      setCustomers(freshCustomers);

      if (!formTableId) {
        showToast("error", "Please choose a table.");
        return;
      }

      const reservationPayload = {
        CustomerId: finalCustomerId ?? undefined,
        TableId: parseInt(formTableId, 10),
        ReservationDate: formDate,
        ReservationTime: `${formStartTime} - ${formEndTime}`,
        PaxCount: formPaxCount,
        DepositAmount: formDeposit,
        Status: formStatus,
        CustomerNote: formNote
      };

      let savedReservation: any = null;

      if (editingReservation) {
        savedReservation = await reservationService.updateReservation(editingReservation.PublicId, reservationPayload);
        showToast("success", "Reservation updated successfully!");
      } else {
        savedReservation = await reservationService.addReservation(reservationPayload);
        showToast("success", "Reservation scheduled successfully!");
      }

      if (formDeposit > 0 && savedReservation) {
        const freshRes = await reservationService.getReservations("", selectedDate);
        const latestRes = freshRes.find(r => r.CustomerId === finalCustomerId && r.TableId === parseInt(formTableId, 10));

        if (latestRes && latestRes.ReservationId) {
          const existingPayment = payments.find(p => p.ReservationId === latestRes.ReservationId);
          if (existingPayment) {
            await reservationService.updatePayment(existingPayment.PublicId, {
              ReservationId: latestRes.ReservationId,
              PaymentMethodId: parseInt(formPaymentMethodId, 10),
              PaymentAmount: formDeposit,
              CardHolderName: `${newCustomerFirstName} ${newCustomerLastName}`,
              CardNumber: formCardNumber
            });
          } else {
            await reservationService.addPayment({
              ReservationId: latestRes.ReservationId,
              PaymentMethodId: parseInt(formPaymentMethodId, 10),
              PaymentAmount: formDeposit,
              CardHolderName: `${newCustomerFirstName} ${newCustomerLastName}`,
              CardNumber: formCardNumber
            });
          }
        }
      }

      setIsModalOpen(false);
      setViewingReservation(null); // Back to timeline
      fetchData();
    } catch (error: any) {
      console.warn("Reservation Save Validation:", error.message);
      showToast("error", error.message || "An error occurred while saving.");
    }
  };

  // Handle Delete / Cancel
  const handleDeleteReservation = async (targetRes = editingReservation) => {
    if (!targetRes) return;
    if (confirm("Are you sure you want to cancel and delete this reservation?")) {
      try {
        await reservationService.deleteReservation(targetRes.PublicId);
        showToast("success", "Reservation removed successfully.");
        setIsModalOpen(false);
        setViewingReservation(null);
        fetchData();
      } catch (error: any) {
        console.error(error);
        showToast("error", "Failed to delete reservation.");
      }
    }
  };

  const handleSendReminders = async () => {
    try {
      const res = await reservationService.sendReminders();
      if (res.Success) {
        showToast("success", res.Message || "Reminders sent successfully!");
      } else {
        showToast("error", res.Message || "Failed to send reminders.");
      }
    } catch (error: any) {
      console.error(error);
      showToast("error", "Error triggering reminders.");
    }
  };

  // Filter tables and reservations for active floor and selected date
  const filteredTables = tables.filter(t => t.FloorId === activeFloorId);
  const compareDateStr = selectedDate ? selectedDate.split("T")[0] : "";

  const activeReservations = reservations.map(res => {
    const customer = customers.find(c => c.CustomerId === res.CustomerId);
    const customerName = customer ? `${customer.FirstName} ${customer.LastName}` : "Unknown Guest";

    const table = tables.find(t => t.TableId === res.TableId);
    const tableNumber = table ? table.TableNumber : "Unassigned";
    const resDateStr = res.ReservationDate ? res.ReservationDate.split("T")[0] : "";

    let startHour = 12;
    let duration = 2;

    const timeStr = res.ReservationTime || "";
    if (timeStr.includes(" - ")) {
      const parts = timeStr.split(" - ");
      const decimalStart = parseTimeToDecimal(parts[0]);
      const decimalEnd = parseTimeToDecimal(parts[1]);
      startHour = decimalStart;
      duration = Math.max(0.5, decimalEnd - decimalStart);
    } else {
      startHour = parseTimeToDecimal(timeStr);
      duration = 2;
    }

    return {
      ...res,
      customerName,
      tableNumber,
      resDateStr,
      startHour,
      duration
    };
  }).filter(res => {
    const table = tables.find(t => t.TableId === res.TableId);
    const matchesFloor = table ? table.FloorId === activeFloorId : false;
    const matchesDate = res.resDateStr === compareDateStr;
    const matchesSearch = searchQuery
      ? res.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (res.CustomerNote && res.CustomerNote.toLowerCase().includes(searchQuery.toLowerCase()))
      : true;
    const isNotCancelled = res.Status?.toLowerCase() !== "cancelled" && res.Status?.toLowerCase() !== "cancel";
    const isNotDeleted = !res.IsDeleted;

    return matchesFloor && matchesDate && matchesSearch && isNotCancelled && isNotDeleted;
  });

  // Hours list (10:00 to 20:00)
  const timelineHours = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

  // Helper variables for Detail View
  const detailCustomer = viewingReservation
    ? customers.find(c => c.CustomerId === viewingReservation.CustomerId)
    : null;

  const detailPaymentMethod = viewingReservation && paymentMethods.length > 0
    ? paymentMethods[0]?.PaymentMethodName || "Visa Card"
    : "Visa Card";

  const handleCompleteReservation = async (targetRes: any) => {
    if (!targetRes) return;
    try {
      await reservationService.updateReservation(targetRes.PublicId, {
        ...targetRes,
        Status: "Completed"
      });
      showToast("success", "Reservation marked as completed.");
      setViewingReservation({ ...targetRes, Status: "Completed" });
      fetchData();
    } catch (error: any) {
      console.error(error);
      showToast("error", "Failed to complete reservation.");
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#0c0c0e] text-white overflow-x-hidden relative">

      {/* Toast Notification */}
      {notification && (
        <div className={cn(
          "fixed top-5 right-6 z-[9999] flex items-center gap-3 px-6 py-3 rounded-2xl shadow-2xl transition-all animate-bounce border",
          notification.type === "success"
            ? "bg-zinc-900 border-[#f4c2d7]/30 text-white"
            : "bg-red-950 border-red-500/30 text-red-200"
        )}>
          {notification.type === "success" ? (
            <div className="w-8 h-8 rounded-full bg-[#f4c2d7] flex items-center justify-center text-zinc-950">
              <Check className="h-4 w-4 stroke-[3px]" />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center text-white">
              <AlertCircle className="h-4 w-4" />
            </div>
          )}
          <span className="font-semibold text-sm">{notification.message}</span>
        </div>
      )}

      {/* ============================================================== */}
      {/* CONDITIONAL RENDER: DETAIL VIEW vs TIMELINE GRID */}
      {/* ============================================================== */}
      {viewingReservation ? (
        <ReservationDetails
          reservation={viewingReservation}
          customers={customers}
          paymentMethods={paymentMethods}
          payment={payments.find(p => p.ReservationId === viewingReservation.ReservationId)}
          onClose={() => setViewingReservation(null)}
          onEdit={handleOpenEditModal}
          onDelete={handleDeleteReservation}
          onComplete={handleCompleteReservation}
        />
      ) : (
        <>
          {/* Top Header Section */}
          <Header title="Reservation" />

          {/* Control Panel: Floor Tabs, Date filter and Actions */}
          <div className="px-6 py-3 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">

              {/* Floor selection tabs */}
              <div className="flex bg-zinc-900/80 p-1.5 rounded-2xl border border-zinc-800">
                {floors.map((floor) => (
                  <button
                    key={floor.FloorId}
                    onClick={() => setActiveFloorId(floor.FloorId || null)}
                    className={cn(
                      "px-6 py-2.5 rounded-xl text-sm font-bold tracking-wide transition-all duration-300",
                      activeFloorId === floor.FloorId
                        ? "bg-[#f4c2d7] text-zinc-950 shadow-lg shadow-[#f4c2d7]/10 scale-100"
                        : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                    )}
                  >
                    {floor.FloorName}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-4">
                {/* Search Input */}
                <input
                  type="text"
                  placeholder="Search Guest..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-[#1e1e20] border border-zinc-800 rounded-2xl px-5 py-3 text-sm text-gray-300 placeholder-zinc-650 focus:outline-none focus:border-[#f4c2d7]/40 w-48 font-medium"
                />

                {/* Quick Date Selector Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setDateDropdownOpen(!dateDropdownOpen)}
                    className="bg-[#1e1e20] text-gray-300 border border-zinc-800 rounded-2xl px-5 py-3 pr-12 font-bold text-sm flex items-center gap-2 hover:bg-zinc-850/80 transition-colors"
                  >
                    <CalendarDays className="h-4 w-4 text-[#f4c2d7]" />
                    <span>
                      {selectedDate === new Date().toISOString().split("T")[0] ? "Today" : selectedDate}
                    </span>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-505" />
                  </button>

                  {dateDropdownOpen && (
                    <div className="absolute right-0 mt-2 p-3 bg-zinc-900 border border-zinc-850 rounded-2xl shadow-2xl z-40 w-64 space-y-2">
                      <button
                        onClick={() => {
                          const today = new Date().toISOString().split("T")[0];
                          setSelectedDate(today);
                          setDateDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-zinc-800 text-white"
                      >
                        Today
                      </button>
                      <button
                        onClick={() => {
                          const tomorrow = new Date();
                          tomorrow.setDate(tomorrow.getDate() + 1);
                          setSelectedDate(tomorrow.toISOString().split("T")[0]);
                          setDateDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-zinc-800 text-white"
                      >
                        Tomorrow
                      </button>
                      <div className="border-t border-zinc-800 my-1 pt-2">
                        <label className="block text-[10px] uppercase font-bold text-zinc-500 px-4 mb-1">Pick custom date</label>
                        <input
                          type="date"
                          value={selectedDate}
                          onChange={(e) => {
                            setSelectedDate(e.target.value);
                            setDateDropdownOpen(false);
                          }}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#f4c2d7]/50"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Send Reminders Button */}
                <button
                  onClick={handleSendReminders}
                  className="bg-zinc-800 hover:bg-zinc-700 text-white font-bold px-4 py-3 rounded-2xl transition-all shadow-md active:scale-95 text-sm flex items-center gap-1.5 border border-zinc-700"
                >
                  <Bell className="h-4 w-4" />
                  <span>Send Reminders</span>
                </button>

                {/* Solid Add Button */}
                <button
                  onClick={handleOpenAddModal}
                  className="bg-[#f4c2d7] hover:bg-[#f4c2d7]/90 text-zinc-950 font-bold px-6 py-3 rounded-2xl transition-all shadow-md active:scale-95 text-sm flex items-center gap-1.5"
                >
                  <Plus className="h-4 w-4 stroke-[3px]" />
                  <span>Add New Reservation</span>
                </button>
              </div>

            </div>

            {/* Modular Reservation Timeline Grid Component */}
            <ReservationTimeline
              loading={loading}
              filteredTables={filteredTables}
              activeFloorId={activeFloorId}
              activeReservations={activeReservations}
              timelineHours={timelineHours}
              onSelectReservation={setViewingReservation}
            />
          </div>
        </>
      )}

      {/* Modular Reservation Form Drawer Component */}
      <ReservationDrawer
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingReservation={editingReservation}
        tables={tables}
        customers={customers}
        paymentMethods={paymentMethods}
        onSave={handleSaveReservation}
        onDelete={handleDeleteReservation}

        formCustomerId={formCustomerId}
        setFormCustomerId={setFormCustomerId}
        formTableId={formTableId}
        setFormTableId={setFormTableId}
        formDate={formDate}
        setFormDate={setFormDate}
        formStartTime={formStartTime}
        setFormStartTime={setFormStartTime}
        formEndTime={formEndTime}
        setFormEndTime={setFormEndTime}
        formPaxCount={formPaxCount}
        setFormPaxCount={setFormPaxCount}
        formDeposit={formDeposit}
        setFormDeposit={setFormDeposit}
        formStatus={formStatus}
        setFormStatus={setFormStatus}
        formNote={formNote}
        setFormNote={setFormNote}
        formPaymentMethodId={formPaymentMethodId}
        setFormPaymentMethodId={setFormPaymentMethodId}

        newCustomerTitle={newCustomerTitle}
        setNewCustomerTitle={setNewCustomerTitle}
        newCustomerLastName={newCustomerLastName}
        setNewCustomerLastName={setNewCustomerLastName}
        newCustomerFirstName={newCustomerFirstName}
        setNewCustomerFirstName={setNewCustomerFirstName}
        newCustomerPhone={newCustomerPhone}
        setNewCustomerPhone={setNewCustomerPhone}
        newCustomerEmail={newCustomerEmail}
        setNewCustomerEmail={setNewCustomerEmail}
        formCardNumber={formCardNumber}
        setFormCardNumber={setFormCardNumber}
      />

    </div>
  );
}
