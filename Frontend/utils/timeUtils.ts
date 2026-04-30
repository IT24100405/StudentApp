export function formatTimeAgo(dateString: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (seconds < 60) return `Updated ${seconds}s ago`;
  
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `Updated ${minutes}m ago`;
  
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Updated ${hours}h ago`;
  
  const days = Math.floor(hours / 24);
  if (days < 30) return `Updated ${days}d ago`;
  
  const months = Math.floor(days / 30);
  if (months < 12) return `Updated ${months}mo ago`;
  
  const years = Math.floor(months / 12);
  return `Updated ${years}y ago`;
}
