import { OFFICIAL_ASSETS } from '../assets/assetPaths';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  framed?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'w-32 min-[360px]:w-38 sm:w-44 2xl:w-48',
  md: 'w-44 sm:w-56',
  lg: 'w-52 sm:w-64',
};

/**
 * Displays the official NGF logo unchanged, un-recoloured, and at its true 1:1 proportions.
 * The surrounding 2.65:1 container trims only the blank outer white padding of the square source asset.
 */
export function BrandLogo({ size = 'md', framed = false, className = '' }: BrandLogoProps) {
  return (
    <span
      className={[
        'inline-flex items-center justify-center bg-white overflow-hidden select-none shrink-0',
        framed ? 'px-3 py-2 rounded-md border border-white/15 shadow-xs' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className={`block aspect-[2.65/1] overflow-hidden ${SIZE_CLASSES[size]}`}>
        <img
          src={OFFICIAL_ASSETS.logo.src}
          alt="Namma Gramam Foundation — நம்ம ஊர், நம்ம உயிர் — official logo"
          width={OFFICIAL_ASSETS.logo.width}
          height={OFFICIAL_ASSETS.logo.height}
          className="w-full h-full object-cover object-center"
          decoding="async"
        />
      </span>
    </span>
  );
}
