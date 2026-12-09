'use client';

import { useEffect } from 'react';
import { SHOWCASE_THEMES, ShowcaseTheme } from '../services/showcase/showcase-engine';

/**
 * Seçilen vitrin temasının arka planını ve metin rengini tüm sayfa gövdesine (body) uygular.
 */
export function useThemeBackdrop(themeName?: string | null) {
  useEffect(() => {
    if (!themeName) return;
    const theme: ShowcaseTheme = SHOWCASE_THEMES[themeName] ?? SHOWCASE_THEMES['classic-slate'];

    const prevBg = document.body.style.background;
    const prevBgColor = document.body.style.backgroundColor;
    const prevColor = document.body.style.color;
    const prevTransition = document.body.style.transition;

    document.body.style.transition = 'background-color 0.25s ease, color 0.25s ease';
    document.body.style.backgroundColor = theme.pageBgHex;
    document.body.style.background = theme.pageGradientCss;
    document.body.style.color = theme.pageTextHex;

    return () => {
      document.body.style.background = prevBg;
      document.body.style.backgroundColor = prevBgColor;
      document.body.style.color = prevColor;
      document.body.style.transition = prevTransition;
    };
  }, [themeName]);
}
