import { Cookie, CupSoda, UtensilsCrossed } from 'lucide-react';
import { MenuCategory } from '../types';

interface MenuPhotoProps {
  src?: string;
  alt: string;
  category: MenuCategory;
  className?: string;
  iconClassName?: string;
}

const PLACEHOLDER_STYLE: Record<
  MenuCategory,
  { bg: string; iconColor: string; Icon: typeof UtensilsCrossed }
> = {
  Makanan: {
    bg: 'bg-orange-50',
    iconColor: 'text-orange-400',
    Icon: UtensilsCrossed,
  },
  Minuman: {
    bg: 'bg-sky-50',
    iconColor: 'text-sky-400',
    Icon: CupSoda,
  },
  Tambahan: {
    bg: 'bg-purple-50',
    iconColor: 'text-purple-400',
    Icon: Cookie,
  },
};

export function MenuPhoto({
  src,
  alt,
  category,
  className = '',
  iconClassName = 'h-9 w-9',
}: MenuPhotoProps) {
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  const { bg, iconColor, Icon } = PLACEHOLDER_STYLE[category];
  return (
    <div
      className={`flex h-full w-full items-center justify-center ${bg} ${className}`}
      aria-hidden="true"
    >
      <Icon className={`${iconClassName} ${iconColor}`} strokeWidth={1.75} />
    </div>
  );
}
