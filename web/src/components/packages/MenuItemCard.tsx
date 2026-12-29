
import Image from "next/image";
import { Utensils } from "lucide-react";

export type MenuItem = {
  _id?: string;
  name: string;
  description: string;
  category: string;
  image: string | null;
};

type MenuItemCardProps = {
  item: MenuItem;
};

export default function MenuItemCard({ item }: MenuItemCardProps) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#EEE5D9]">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[#A99B8A]">
            <Utensils size={36} />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-serif text-xl font-bold text-[#302821]">
          {item.name}
        </h3>

        <p className="mt-2 min-h-[60px] text-sm leading-5 text-[#6F655B]">
          {item.description}
        </p>

        <span className="mt-3 inline-flex rounded-full bg-[#F7E9D6] px-3 py-1 text-xs font-medium text-[#89572F]">
          {item.category}
        </span>
      </div>
    </article>
  );
}
