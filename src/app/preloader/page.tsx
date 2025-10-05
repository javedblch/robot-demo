/* eslint-disable */
// @ts-nocheck

'use client';

import { useRef, useState } from 'react';
import styles from './preloader.module.css';
import { TechBackground } from '@/components/TechBackground';
import { useRouter } from 'next/navigation';

export default function PreloaderPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [robotLanded, setRobotLanded] = useState(false);
  const router = useRouter();

  const handleRobotLanded = () => {
    setRobotLanded(true);
  };

  const handleLoadingComplete = () => {
    // Fade out and navigate to main page
    if (containerRef.current) {
      containerRef.current.style.transition = 'opacity 1s ease';
      containerRef.current.style.opacity = '0';
      setTimeout(() => {
        router.push('/'); // Navigate to main page
      }, 1000);
    }
  };

  return (
    <div className={styles.preloaderContainer} ref={containerRef}>
      <div className={styles.techLayer}>
        <TechBackground 
          containerRef={containerRef} 
          onRobotLanded={handleRobotLanded}
          onLoadingComplete={handleLoadingComplete}
        />
      </div>
    </div>
  );
}