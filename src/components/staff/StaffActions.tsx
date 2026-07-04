import { Eye, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface StaffActionsProps {
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function StaffActions({ onView, onEdit, onDelete }: StaffActionsProps) {
  return (
    <div className="flex items-center gap-3">
      <Button variant="ghost" size="icon" onClick={onView} className="h-8 w-8 rounded-full bg-primary/20 text-primary hover:bg-primary/30">
        <Eye className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={onEdit} className="h-8 w-8 rounded-full bg-primary/20 text-primary hover:bg-primary/30">
        <Pencil className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={onDelete} className="h-8 w-8 rounded-full bg-red-500 text-white hover:bg-red-600">
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}
