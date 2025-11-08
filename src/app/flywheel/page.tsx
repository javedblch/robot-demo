/* eslint-disable */
// @ts-nocheck

'use client';

import { useEffect, useRef, RefObject, useState, useCallback } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import gsap from 'gsap';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import styles from './preloader.module.css';

export default function FlyerWheelPage() {

    const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div className={styles.preloaderContainer} ref={containerRef}>
          <div className={styles.techLayer}>
      




      </div>
    </div>
  );
}