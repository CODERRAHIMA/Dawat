import Image from "next/image";
import Link from "next/link";
import { Eye, ImageOff, Pencil, Trash2 } from "lucide-react";

import type { ManagerPackage } from "@/lib/package-options";
import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

function getPackageStatus(pkg: ManagerPackage) {
  if (pkg.status === "DRAFT") {
    return {
      label: "Draft",
      className: "bg-[#F5EBDD] text-[#8F5A2C]",
    };
  }

  if (!pkg.isActive) {
    return {
      label: "Unavailable",
      className: "bg-[#FCE8E6] text-[#B5472E]",
    };
  }

  return {
    label: "Published",
    className: "bg-[#EDF3E4] text-[#526B35]",
  };
}

export default function ManagerPackageCard({
  pkg,
  onEdit,
  onDelete,
}: {
  pkg: ManagerPackage;
  onEdit: (pkg: ManagerPackage) => void;
  onDelete: (pkg: ManagerPackage) => void;
}) {
  const status = getPackageStatus(pkg);

  return (
    <TableRow className="border-[#E9DFD1] transition-colors hover:bg-[#F7F5EF]/70">
      <TableCell className="py-4 pl-5">
        <div className="flex min-w-[230px] items-center gap-3">
          <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-[#F5EBDD]">
            {pkg.images?.[0] ? (
              <Image
                src={pkg.images[0]}
                alt={pkg.name}
                fill
                unoptimized
                sizes="48px"
                className="object-cover"
              />
            ) : (
              <ImageOff
                size={18}
                className="absolute inset-0 m-auto text-[#B77945]"
              />
            )}
          </div>

          <div className="min-w-0">
            <p className="line-clamp-1 font-semibold text-[#302821]">
              {pkg.name}
            </p>
            <p className="line-clamp-1 text-xs text-[#81776D]">
              {pkg.shortDescription}
            </p>
          </div>
        </div>
      </TableCell>

      <TableCell>
        <span className="whitespace-nowrap text-sm text-[#6F655B]">
          {pkg.category}
        </span>
      </TableCell>

      <TableCell>
        <span className="whitespace-nowrap font-semibold text-[#302821]">
          ৳{pkg.pricePerPerson.toLocaleString("en-BD")}
        </span>
      </TableCell>

      <TableCell>
        <span className="whitespace-nowrap text-sm text-[#302821]">
          {pkg.minGuests}
          {pkg.maxGuests ? ` – ${pkg.maxGuests}` : "+"}
        </span>
      </TableCell>

      <TableCell>
        <span className="whitespace-nowrap text-sm text-[#6F655B]">
          {pkg.menuItems?.length ?? 0} items
        </span>
      </TableCell>

      <TableCell>
        <span
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
        >
          <span className="size-1.5 rounded-full bg-current" />
          {status.label}
        </span>
      </TableCell>

      <TableCell className="pr-5">
        <div className="flex justify-end gap-2">
          <Link
            href={`/packages/${pkg._id}`}
            title="View package details"
            aria-label={`View ${pkg.name} details`}
            className="inline-flex size-9 items-center justify-center rounded-lg border border-[#E9DFD1] text-[#6F655B] transition-colors hover:bg-[#F5EBDD]"
          >
            <Eye size={16} />
          </Link>

          <Button
            type="button"
            variant="outline"
            size="icon"
            title="Edit package"
            aria-label={`Edit ${pkg.name}`}
            onClick={() => onEdit(pkg)}
            className="size-9 rounded-lg border-[#E9DFD1]"
          >
            <Pencil size={15} />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            title="Delete package"
            aria-label={`Delete ${pkg.name}`}
            onClick={() => onDelete(pkg)}
            className="size-9 rounded-lg border-[#E9DFD1]"
          >
            <Trash2 size={15} />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}
