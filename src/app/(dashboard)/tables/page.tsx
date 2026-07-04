"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { reservationService } from "@/services/reservation-service";
import { TableMasterResponse, FloorMasterResponse } from "@/types/api";
import { Plus, Users, Armchair, QrCode, Edit2, Trash2, LayoutGrid } from "lucide-react";
import { AddTableModal } from "@/components/tables/AddTableModal";
import { AddFloorModal } from "@/components/tables/AddFloorModal";
import { QRCodeCanvas } from "qrcode.react";

export default function TablesPage() {
  const [activeTab, setActiveTab] = useState<"tables" | "floors">("tables");

  // Tables State
  const [tables, setTables] = useState<TableMasterResponse[]>([]);
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);
  const [tableToEdit, setTableToEdit] = useState<TableMasterResponse | null>(null);

  // Floors State
  const [floors, setFloors] = useState<FloorMasterResponse[]>([]);
  const [isFloorModalOpen, setIsFloorModalOpen] = useState(false);
  const [floorToEdit, setFloorToEdit] = useState<FloorMasterResponse | null>(null);

  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const today = new Date().toISOString().split("T")[0];
      const [tablesData, floorsData, resData] = await Promise.all([
        reservationService.getTables(),
        reservationService.getFloors(),
        reservationService.getReservations("", today)
      ]);
      setTables(tablesData || []);
      setFloors(floorsData || []);
      setReservations(resData || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Table Handlers
  const handleEditTable = (table: TableMasterResponse) => {
    setTableToEdit(table);
    setIsTableModalOpen(true);
  };

  const handleDeleteTable = async (publicId: string) => {
    if (confirm("Are you sure you want to delete this table?")) {
      try {
        await reservationService.deleteTable(publicId);
        fetchData();
      } catch (error) {
        console.error("Error deleting table:", error);
      }
    }
  };

  const openAddTableModal = () => {
    setTableToEdit(null);
    setIsTableModalOpen(true);
  };

  // Floor Handlers
  const handleEditFloor = (floor: FloorMasterResponse) => {
    setFloorToEdit(floor);
    setIsFloorModalOpen(true);
  };

  const handleDeleteFloor = async (publicId: string) => {
    if (confirm("Are you sure you want to delete this floor? Note: Ensure no tables are assigned to this floor first.")) {
      try {
        await reservationService.deleteFloor(publicId);
        fetchData();
      } catch (error) {
        console.error("Error deleting floor:", error);
      }
    }
  };

  const openAddFloorModal = () => {
    setFloorToEdit(null);
    setIsFloorModalOpen(true);
  };

  const getStatusColor = (status: string | undefined) => {
    switch (status) {
      case "Occupied":
        return "border-green-500 bg-green-500/10";
      case "Reserved":
        return "border-pink-500 bg-pink-500/10";
      default:
        return "border-white/10 bg-[#1a1a1c]";
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#0c0c0e] text-white">
      <Header title="Table & Floor Management" />

      <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
        {/* Header and Tabs */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h2 className="text-2xl font-bold">Restaurant Layout</h2>
            <p className="text-gray-400 text-sm">Manage your floors, seating, and QR codes.</p>
          </div>

          <div className="flex bg-[#1a1a1c] p-1 rounded-xl border border-white/10">
            <button
              onClick={() => setActiveTab("tables")}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold transition-all ${
                activeTab === "tables"
                  ? "bg-primary text-black shadow-lg"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <Armchair className="w-4 h-4" /> Tables
            </button>
            <button
              onClick={() => setActiveTab("floors")}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold transition-all ${
                activeTab === "floors"
                  ? "bg-primary text-black shadow-lg"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <LayoutGrid className="w-4 h-4" /> Floors
            </button>
          </div>

          {activeTab === "tables" ? (
            <button
              onClick={openAddTableModal}
              className="flex items-center gap-2 bg-primary text-black px-4 py-2.5 rounded-xl font-bold hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-5 h-5" /> Add New Table
            </button>
          ) : (
            <button
              onClick={openAddFloorModal}
              className="flex items-center gap-2 bg-primary text-black px-4 py-2.5 rounded-xl font-bold hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-5 h-5" /> Add New Floor
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : activeTab === "tables" ? (
          /* Tables Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {tables.map((table) => {
              const now = new Date();
              const currentHour = now.getHours();
              const currentMinute = now.getMinutes();
              const currentTimeInMinutes = currentHour * 60 + currentMinute;
              
              const hasActiveReservation = reservations.some(r => {
                if (r.TableId !== table.TableId || r.Status === "Cancelled" || r.Status === "Completed") return false;
                if (!r.ReservationTime) return false;
                
                // Parse time carefully handling "12 : 00 PM" or "14:30" formats
                const timeStr = r.ReservationTime.toString().trim();
                const match = timeStr.match(/(\d+)\s*:\s*(\d+)\s*(AM|PM)?/i);
                if (!match) return false;
                
                let resHour = parseInt(match[1], 10);
                const resMinute = parseInt(match[2], 10);
                const ampm = match[3] ? match[3].toUpperCase() : null;
                
                if (ampm === 'PM' && resHour < 12) resHour += 12;
                if (ampm === 'AM' && resHour === 12) resHour = 0;
                
                const resTimeInMinutes = resHour * 60 + resMinute;
                const startTime = resTimeInMinutes; // Show as reserved exactly at the reservation time
                const endTime = resTimeInMinutes + 120; // Lasts for 2 hours
                
                return currentTimeInMinutes >= startTime && currentTimeInMinutes <= endTime;
              });

              const isOccupied = table.Status === 'Occupied';
              const isReserved = table.Status === 'Reserved' || hasActiveReservation;
              const displayStatus = isOccupied ? 'Occupied' : (isReserved ? 'Reserved' : 'Available');

              return (
              <div
                key={table.PublicId}
                className={`relative rounded-2xl border-2 p-5 transition-all hover:scale-[1.02] ${getStatusColor(displayStatus)}`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-2xl font-black mb-1">{table.TableNumber}</h3>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wider
                      ${displayStatus === 'Occupied' ? 'bg-green-500/20 text-green-400' : 
                        displayStatus === 'Reserved' ? 'bg-pink-500/20 text-pink-400' : 
                        'bg-white/10 text-gray-300'}`}
                    >
                      {displayStatus}
                    </span>
                  </div>
                  
                  {/* QR Code */}
                  <div className="bg-white p-2 rounded-xl shadow-lg flex flex-col items-center gap-1 group relative">
                    <QRCodeCanvas 
                      value={table.QRCodeUrl || `${typeof window !== 'undefined' ? window.location.origin : ''}/dine-in/table/${table.PublicId}`}
                      size={60}
                      level={"L"}
                    />
                    <span className="text-[9px] text-black font-bold flex items-center gap-1">
                      <QrCode className="w-3 h-3" /> SCAN ME
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-300 mb-6">
                  <div className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-lg">
                    <Users className="w-4 h-4 text-gray-400" />
                    <span className="font-medium">{table.Capacity} Persons</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-lg">
                    <LayoutGrid className="w-4 h-4 text-gray-400" />
                    <span className="font-medium">{floors.find(f => f.FloorId === table.FloorId)?.FloorName || "Main"}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => handleEditTable(table)}
                    className="flex-1 flex items-center justify-center gap-2 bg-black/30 hover:bg-black/50 py-2 rounded-xl text-sm font-medium transition-colors"
                  >
                    <Edit2 className="w-4 h-4" /> Edit
                  </button>
                  <button 
                    onClick={() => handleDeleteTable(table.PublicId)}
                    className="flex-1 flex items-center justify-center gap-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 py-2 rounded-xl text-sm font-medium transition-colors"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              </div>
            )})}
          </div>
        ) : (
          /* Floors Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {floors.map((floor) => {
              const floorTables = tables.filter(t => t.FloorId === floor.FloorId);
              return (
                <div
                  key={floor.PublicId}
                  className="bg-[#1a1a1c] border border-white/10 rounded-2xl p-5 hover:border-primary/50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                        <LayoutGrid className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">{floor.FloorName}</h3>
                        <p className="text-sm text-gray-400">{floorTables.length} Tables Assigned</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleEditFloor(floor)}
                      className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 py-2.5 rounded-xl text-sm font-medium transition-colors"
                    >
                      <Edit2 className="w-4 h-4" /> Edit
                    </button>
                    <button 
                      onClick={() => handleDeleteFloor(floor.PublicId)}
                      className="flex-1 flex items-center justify-center gap-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 py-2.5 rounded-xl text-sm font-medium transition-colors"
                    >
                      <Trash2 className="w-4 h-4" /> Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <AddTableModal
        isOpen={isTableModalOpen}
        onClose={() => setIsTableModalOpen(false)}
        onSuccess={fetchData}
        tableToEdit={tableToEdit}
      />

      <AddFloorModal
        isOpen={isFloorModalOpen}
        onClose={() => setIsFloorModalOpen(false)}
        onSuccess={fetchData}
        floorToEdit={floorToEdit}
      />
    </div>
  );
}
