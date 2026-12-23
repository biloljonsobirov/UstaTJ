export const easeOut = [0.23, 1, 0.32, 1] as const;

export const durations = {
  press: 0.14,
  hover: 0.18,
  ui: 0.22,
  modal: 0.26,
  reveal: 0.36,
};

export const fadeUp = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1 },
};
