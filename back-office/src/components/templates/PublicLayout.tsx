import { ReactNode, useEffect, useState } from 'react';

import banner from '@/assets/banner.webp';
import banner2 from '@/assets/banner2.webp';
import banner3 from '@/assets/banner3.webp';
import banner4 from '@/assets/banner4.webp';
import FeedboostLogo from '@/assets/logo-e-feedboost.webp';

interface PublicLayoutProps {
  children: ReactNode;
}

const banners = [banner, banner2, banner3, banner4];

export const PublicLayout = ({ children }: PublicLayoutProps) => {
  const [currentBanner, setCurrentBanner] = useState(() => Math.floor(Math.random() * banners.length));

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBanner(prev => (prev + 1) % banners.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Zone gauche : contenu */}
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <img src={FeedboostLogo} alt="Feedboost logo" width={100} height={56} />
        <div className="flex flex-1 items-center justify-center" id="form-section">
          <div className="w-full max-w-xs">{children}</div>
        </div>
      </div>

      <div className="relative hidden lg:block">
        {banners.map((img, index) => (
          <img
            key={index}
            src={img}
            alt={`Banner ${index}`}
            draggable={false}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out 
              ${index === currentBanner ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
          />
        ))}
      </div>
    </div>
  );
};
