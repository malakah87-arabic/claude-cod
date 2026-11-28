// Zeitplan der Endkarte (nonverbal: keine gesprochene CTA, nur Geräusche).
export const WIPE: [number, number] = [90.95, 91.85]; // Tinten-Wischer in das Grün
export const ENDKARTE_START = 91.0;
export const LOGO_IN: [number, number] = [91.5, 93.0]; // Logo von unten nach oben, Lichtkante
export const CTA_LINES = [93.1, 93.8, 94.4]; // cta, zeile, Serien-Zeile (Zeile für Zeile)
export const RUHE_END = CTA_LINES[2] + 0.9 + 4.0; // endkarte-ruhe: 4 s ruhig
export const NV_START = RUHE_END;
export const NV = {
  match: [NV_START, NV_START + 0.6] as [number, number],
  toFollow: [NV_START + 0.6, NV_START + 1.4] as [number, number],
  clickFollow: NV_START + 1.4,
  toLike: [NV_START + 2.2, NV_START + 3.0] as [number, number],
  clickLike: NV_START + 3.0,
  toShare: [NV_START + 3.6, NV_START + 4.3] as [number, number],
  clickShare: NV_START + 4.3,
  planeOut: [NV_START + 4.35, NV_START + 5.35] as [number, number],
  end: NV_START + 5.8,
};
export const LOOP_START = NV.end;
export const ENDE = LOOP_START + 2.5;
