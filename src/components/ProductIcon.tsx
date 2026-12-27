import React from 'react';
import {
  Backpack,
  Camera,
  Headphones,
  Keyboard,
  LampDesk,
  Laptop,
  Monitor,
  Mouse,
  PenTool,
  Shirt,
  Speaker,
  Watch,
} from 'lucide-react';
import { Product } from '../types';

export const ProductIcon: React.FC<{ name: Product['iconName']; size?: number }> = ({
  name,
  size = 52,
}) => {
  const props = { size, strokeWidth: 1.6, color: '#0f172a' };
  switch (name) {
    case 'headphones':
      return <Headphones {...props} />;
    case 'watch':
      return <Watch {...props} />;
    case 'pen':
      return <PenTool {...props} />;
    case 'laptop':
      return <Laptop {...props} />;
    case 'keyboard':
      return <Keyboard {...props} />;
    case 'speaker':
      return <Speaker {...props} />;
    case 'camera':
      return <Camera {...props} />;
    case 'backpack':
      return <Backpack {...props} />;
    case 'shirt':
      return <Shirt {...props} />;
    case 'monitor':
      return <Monitor {...props} />;
    case 'mouse':
      return <Mouse {...props} />;
    case 'lamp':
      return <LampDesk {...props} />;
  }
};
