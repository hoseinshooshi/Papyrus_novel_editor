import React, { useEffect, useRef } from 'react';
import lottie, { AnimationItem } from 'lottie-web';
import loadingAnimation from '../assets/motions/loading.json';
import notificationAnimation from '../assets/motions/notification.json';
import errorAnimation from '../assets/motions/error.json';
import hoverAnimation from '../assets/motions/hover.json';
import savedAnimation from '../assets/motions/saved.json';

export type LogoMotion = 'none' | 'loading' | 'saved' | 'notification' | 'error' | 'hover';
export type LogoVariant = 'adaptive' | 'light' | 'dark' | 'transparent';

interface PapyrusLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  variant?: LogoVariant;
  motion?: LogoMotion;
  withText?: boolean;
  subtitle?: string;
  className?: string;
  onClick?: () => void;
  language?: 'en' | 'fa';
}

const MOTION_MAP: Record<Exclude<LogoMotion, 'none'>, any> = {
  loading: loadingAnimation,
  notification: notificationAnimation,
  error: errorAnimation,
  hover: hoverAnimation,
  saved: savedAnimation
};

// The supplied artwork is centered inside a 216×140 animation canvas.
// This viewport enlarges that canvas while clipping only its empty margins.
const ARTWORK_VIEWPORT: React.CSSProperties = {
  position: 'absolute',
  left: '50%',
  top: '50%',
  width: '364%',
  height: '236%',
  maxWidth: 'none',
  transform: 'translate(-50%, -50%)'
};

export const PapyrusLogo: React.FC<PapyrusLogoProps> = ({
  size = 'md',
  variant = 'adaptive',
  motion = 'none',
  withText = false,
  subtitle,
  className = '',
  onClick,
  language = 'en'
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const animInstanceRef = useRef<AnimationItem | null>(null);

  const sizeConfig = {
    xs: { box: 'w-6 h-6', icon: 'w-5 h-5', text: 'text-sm', sub: 'text-[9px]' },
    sm: { box: 'w-8 h-8', icon: 'w-7 h-7', text: 'text-base', sub: 'text-[10px]' },
    md: { box: 'w-10 h-10', icon: 'w-9 h-9', text: 'text-lg', sub: 'text-[11px]' },
    lg: { box: 'w-12 h-12', icon: 'w-11 h-11', text: 'text-xl', sub: 'text-xs' },
    xl: { box: 'w-16 h-16', icon: 'w-14 h-14', text: 'text-2xl', sub: 'text-xs' }
  }[size];

  const getBadgeStyle = () => {
    switch (variant) {
      case 'light':
        return 'bg-[#f5f1e6] text-[#2c251d] border border-[#dbd0ba]/60 shadow-xs';
      case 'dark':
        return 'bg-[#2d2621] text-[#ece5d8] border border-[#4a4039] shadow-xs';
      case 'transparent':
        return 'bg-transparent text-current';
      case 'adaptive':
      default:
        return 'bg-[#f5f1e6] dark:bg-[#2d2621] text-[#2c251d] dark:text-[#ece5d8] border border-[#dbd0ba] dark:border-[#4a4039] shadow-xs';
    }
  };

  const getArtworkFilter = () => {
    if (variant === 'dark') return 'brightness-0 invert';
    if (variant === 'light') return '';
    return 'dark:brightness-0 dark:invert';
  };

  useEffect(() => {
    if (motion === 'none' || !containerRef.current) {
      animInstanceRef.current?.destroy();
      animInstanceRef.current = null;
      return;
    }

    animInstanceRef.current?.destroy();
    animInstanceRef.current = null;

    try {
      const anim = lottie.loadAnimation({
        container: containerRef.current,
        renderer: 'svg',
        rendererSettings: { preserveAspectRatio: 'xMidYMid meet' },
        loop: motion === 'loading' || motion === 'hover',
        autoplay: true,
        animationData: MOTION_MAP[motion]
      });

      animInstanceRef.current = anim;

      return () => {
        anim.destroy();
        if (animInstanceRef.current === anim) {
          animInstanceRef.current = null;
        }
      };
    } catch (err) {
      console.warn('Lottie motion error:', err);
      animInstanceRef.current = null;
    }
  }, [motion]);

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center gap-2.5 select-none ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <div
        className={`${sizeConfig.box} rounded-lg flex items-center justify-center shrink-0 overflow-hidden transition-all duration-200 ${getBadgeStyle()}`}
      >
        <div className={`${sizeConfig.icon} relative flex items-center justify-center overflow-hidden `}>
          {motion !== 'none' ? (
            <div
              ref={containerRef}
              aria-hidden="true"
              className={`absolute ${getArtworkFilter()}`}
              style={ARTWORK_VIEWPORT}
            />
          ) : (
            <img
              src="/papyrus-logo.svg"
              alt=""
              aria-hidden="true"
              draggable={false}
              className={`absolute ${getArtworkFilter()}`}
              style={ARTWORK_VIEWPORT}
            />
          )}
        </div>
      </div>

      {withText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 leading-none">
            <span className={`font-serif font-bold text-foreground tracking-wide ${sizeConfig.text}`}>
              Papyrus
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-primary/15 text-primary border border-primary/20">
              {language === 'fa' ? 'نسخه رمان' : 'Novelist'}
            </span>
          </div>
          <span className={`font-serif text-muted-foreground italic mt-0.5 ${sizeConfig.sub}`}>
            {subtitle || (language === 'fa' ? 'استودیو تخصصی رمان و کتاب' : 'Studio for Novelists')}
          </span>
        </div>
      )}
    </div>
  );
};
