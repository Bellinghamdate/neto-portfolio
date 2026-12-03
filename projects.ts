export interface Project {
  title: string;
  date: string; // Ngày thực hiện, YYYY-MM-DD.
  description: string;
  url?: string;
  images?: string[];
}

export const projects: Project[] = [{
  title: 'Flappy Chat', date: '2026-12-02',
  description: 'Chạm để robot pixel bay qua các bong bóng chat và phá kỷ lục.',
  url: './games/flappy-chat/'
}, {
  title: 'Tính tiền phòng trọ', date: '2026-11-28',
  description: 'Tính tiền từng người theo hóa đơn, công tơ và các khoản dùng chung.',
  url: './projects/chia-tien-tro/'
}];

export function newestFirst(items: readonly Project[]) {
  return [...items].sort((a, b) => b.date.localeCompare(a.date));
}
