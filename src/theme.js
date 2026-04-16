export const colors = {
  canvas: "#08111f",
  card: "#10213a",
  cardMuted: "#152948",
  text: "#f6f8ff",
  textMuted: "#97a8c4",
  stroke: "#27456d",
  success: "#2ee6a6",
  warning: "#ffbf69",
  danger: "#ff6b6b",
  medical: "#ff5a5f",
  fire: "#ff8a3d",
  police: "#5ea1ff",
  monitor: "#28d7a1",
};

export const appTheme = {
  roles: {
    guest: {
      background: colors.canvas,
      accent: "#8fe3ff",
    },
    dispatcher: {
      background: "#071222",
      accent: colors.medical,
    },
    driver: {
      background: "#091423",
      accent: "#ffd166",
    },
    monitor: {
      background: "#06160f",
      accent: colors.monitor,
    },
  },
  serviceAccents: {
    medical: colors.medical,
    fire: colors.fire,
    police: colors.police,
  },
};
