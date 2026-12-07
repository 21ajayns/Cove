import gamingNook from '../../assets/portraits/lavender-nook.jpg';
import readingNook from '../../assets/portraits/reading-nook.jpg';
import type { Screen } from '../types/models';

export interface Portrait {
  src: string;
  alt: string;
}

/** The image beside each screen. Clicking the image switches screen. To change one, replace the file in src/assets/portraits/. */
export const portraits: Record<Screen, Portrait> = {
  todos: {
    src: gamingNook,
    alt: 'A cosy gaming desk with headphones, a controller and a sleeping cat',
  },
  notes: {
    src: readingNook,
    alt: 'A desk with a lantern, books and a mug, and a cat asleep beside the monitor',
  },
};
