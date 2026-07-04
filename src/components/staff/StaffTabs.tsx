import { cn } from "@/lib/utils";

interface StaffTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function StaffTabs({ activeTab, setActiveTab }: StaffTabsProps) {
  const tabs = [
    { id: 'management', label: 'Staff Management' },
    { id: 'attendance', label: 'Attendance' },
  ];

  return (
    <div className="flex items-center gap-1 bg-transparent mb-6">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={cn(
            "px-6 py-2.5 text-sm font-semibold transition-all rounded-lg",
            activeTab === tab.id 
              ? "bg-primary text-background shadow-lg shadow-primary/20" 
              : "text-gray-400 hover:text-foreground"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
