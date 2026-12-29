"use client";

import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  infoInput: string;
  setInfoInput: (value: string) => void;
  additionalInfo: string[];
  onAdd: () => void;
  onRemove: (index: number) => void;
};

export default function PackageAdditionalInfo({
  infoInput,
  setInfoInput,
  additionalInfo,
  onAdd,
  onRemove,
}: Props) {
  return (
    <section className="space-y-3 border-t border-[#E9DFD1] pt-5">
      <Label htmlFor="pkg-info" className="text-[#44382E]">
        Additional Information
      </Label>

      <div className="flex gap-2">
        <Input
          id="pkg-info"
          value={infoInput}
          onChange={(e) => setInfoInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onAdd();
            }
          }}
          placeholder="Professional buffet setup"
          className="h-11 rounded-xl border-[#E9DFD1] bg-white"
        />

        <Button
          type="button"
          onClick={onAdd}
          variant="outline"
          className="h-11 shrink-0 gap-1.5 rounded-xl border-[#E9DFD1] bg-white px-4 text-[#302821] hover:bg-[#F7F5EF]"
        >
          <Plus size={16} />
          Add
        </Button>
      </div>

      {additionalInfo.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {additionalInfo.map((info, index) => (
            <span
              key={`${info}-${index}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E9DFD1] bg-white px-3 py-1.5 text-xs text-[#44382E]"
            >
              {info}
              <button
                type="button"
                onClick={() => onRemove(index)}
                aria-label={`Remove ${info}`}
                className="text-[#81776D] hover:text-[#B5472E]"
              >
                <X size={13} />
              </button>
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
