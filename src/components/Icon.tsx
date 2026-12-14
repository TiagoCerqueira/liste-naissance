const paths: Record<string, string> = {
  stroller: "M6 4a8 8 0 0 1 8 8H6V4Zm8 8h4l2-5M5 12h14a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Zm2 7a1.5 1.5 0 1 0 0-.01M17 19a1.5 1.5 0 1 0 0-.01",
  bed: "M3 6v13M21 10v9M3 15h18M3 11h5a2 2 0 0 1 2 2v2M6 6v5M10 6v5M14 6v5M18 10V6",
  chair: "M8 3h8l-1 8H9L8 3Zm1 8-2 10m8-10 2 10M7 15h10",
  bottle: "M10 2h4v3h-4zM9 5h6l1 3v12a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V8l1-3Zm-1 7h8m-8 4h8",
  monitor: "M4 6h16v10H4zM12 16v4m-4 0h8M9 11a3 3 0 0 1 6 0",
  rocker: "M4 14c3 4 13 4 16 0M7 13l2-6h6l2 6M8 20l2-3m6 3-2-3",
  cloud: "M7 18a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17 8.5 4.75 4.75 0 0 1 17.5 18H7Z",
  drop: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z",
  hand: "M8 13V6a1.5 1.5 0 0 1 3 0v5m0-6a1.5 1.5 0 0 1 3 0v6m0-4a1.5 1.5 0 0 1 3 0v7a6 6 0 0 1-6 6h-1a5 5 0 0 1-4.5-2.8L4 14a1.5 1.5 0 0 1 2.6-1.5L8 14",
  gift: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7S10 3 8 3.5 7 7 12 7Zm0 0s2-4 4-3.5S17 7 12 7Z",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z",
  star: "m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7L12 3Z",
  moon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z",
  bag: "M5 8h14l-1 12H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2",
  check: "m5 12 4 4 10-10",
  close: "M6 6l12 12M18 6 6 18",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4",
  home: "M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-5h4v5",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3c0-.4 0-.8-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14.5 3h-5l-.4 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2l.4 2.6h5l.4-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z",
  refresh: "M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4",
};

export function Icon({ name, className = "h-6 w-6" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={paths[name] ?? paths.gift} />
    </svg>
  );
}
