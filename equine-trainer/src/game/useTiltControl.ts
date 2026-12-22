import { useCallback, useEffect, useRef, useState } from 'react';
import type { TiltStatus } from './types';

interface UseTiltControlOptions {
  enabled: boolean;
  onSteer: (normalized: number) => void;
}

export function useTiltControl({ enabled, onSteer }: UseTiltControlOptions) {
  const [status, setStatus] = useState<TiltStatus>('OFF');
  const [tiltDeg, setTiltDeg] = useState(0);
  const onSteerRef = useRef(onSteer);
  onSteerRef.current = onSteer;

  const disableTilt = useCallback(() => {
    setStatus('OFF');
    setTiltDeg(0);
    onSteerRef.current(0);
  }, []);

  const enableTilt = useCallback(async () => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setStatus('UNSUPPORTED');
      return;
    }

    const DevOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };

    if (typeof DevOrient.requestPermission === 'function') {
      try {
        const res = await DevOrient.requestPermission();
        if (res === 'granted') {
          setStatus('ACTIVE');
        } else {
          setStatus('DENIED');
        }
      } catch {
        setStatus('DENIED');
      }
      return;
    }

    setStatus('ACTIVE');
  }, []);

  const toggleTilt = useCallback(() => {
    if (status === 'ACTIVE') {
      disableTilt();
    } else {
      void enableTilt();
    }
  }, [disableTilt, enableTilt, status]);

  useEffect(() => {
    if (!enabled || status !== 'ACTIVE') {
      onSteerRef.current(0);
      return;
    }

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null && e.beta === null) return;

      const angle =
        typeof window.screen?.orientation?.angle === 'number'
          ? window.screen.orientation.angle
          : 0;

      let rawDeg = e.gamma ?? 0;
      if (angle === 90) {
        rawDeg = e.beta ?? 0;
      } else if (angle === 270 || angle === -90) {
        rawDeg = -(e.beta ?? 0);
      }

      // Deadzone of ±6 degrees, max steering at ±38 degrees for smooth turns
      const deadzone = 6;
      const maxAngle = 38;
      let normalized = 0;
      if (Math.abs(rawDeg) > deadzone) {
        const sign = rawDeg > 0 ? 1 : -1;
        const linear = Math.min(1, (Math.abs(rawDeg) - deadzone) / (maxAngle - deadzone));
        normalized = sign * Math.pow(linear, 1.25);
      }

      setTiltDeg(Math.round(rawDeg));
      onSteerRef.current(normalized);
    };

    window.addEventListener('deviceorientation', handleOrientation);
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
      onSteerRef.current(0);
    };
  }, [enabled, status]);

  return {
    tiltStatus: status,
    tiltDeg,
    toggleTilt,
    disableTilt,
  };
}
