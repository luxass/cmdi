const STORAGE_KEY = 'playground-bg-color';

export type BackgroundColor = 'blue' | 'green' | 'pink' | 'purple' | null;

const colorClasses: Record<NonNullable<BackgroundColor>, string> = {
  blue: 'bg-blue-500/10',
  green: 'bg-green-500/10',
  pink: 'bg-pink-500/10',
  purple: 'bg-purple-500/10',
};

export function getBackground(): BackgroundColor {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEY) as BackgroundColor;
}

export function setBackground(color: BackgroundColor): void {
  if (typeof window === 'undefined') return;
  
  const body = document.body;
  
  Object.values(colorClasses).forEach((cls) => {
    body.classList.remove(cls);
  });
  
  if (color && colorClasses[color]) {
    body.classList.add(colorClasses[color]);
    localStorage.setItem(STORAGE_KEY, color);
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function applyBackground(): void {
  const color = getBackground();
  if (color && colorClasses[color]) {
    document.body.classList.add(colorClasses[color]);
  }
}
