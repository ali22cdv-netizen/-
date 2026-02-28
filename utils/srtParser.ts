import { SrtSegment } from '../types';

export const parseSrt = (srtContent: string): SrtSegment[] => {
  const segments: SrtSegment[] = [];
  const blocks = srtContent.trim().split(/\n\s*\n/);

  blocks.forEach((block) => {
    const lines = block.split('\n').map(line => line.trim());
    if (lines.length >= 3) {
      const id = parseInt(lines[0]);
      const timeMatch = lines[1].match(/(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})/);
      
      if (timeMatch && !isNaN(id)) {
        const text = lines.slice(2).join(' ').trim();
        if (text) {
          segments.push({
            id,
            startTime: timeMatch[1],
            endTime: timeMatch[2],
            text
          });
        }
      }
    }
  });

  return segments;
};
