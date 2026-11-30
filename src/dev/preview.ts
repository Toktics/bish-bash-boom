import { ARENA_THEMES, BALL_STYLES, type MetaManager } from '../game/meta';
import type { ArenaScene } from '../render/scene';

export function mountPreview(meta: MetaManager, arena: ArenaScene): void {
    const bar = document.createElement('div');
    bar.id = 'preview-bar';
    bar.className = 'preview-bar';
    const renderBar = () => {
      const arenaBtns = ARENA_THEMES.map(
        (a) =>
          `<button class="preview-chip${meta.profile.selectedArena === a.id ? ' active' : ''}" data-pa="${a.id}">${a.name}</button>`
      ).join('');
      const ballBtns = BALL_STYLES.map(
        (b) =>
          `<button class="preview-chip${meta.profile.selectedBallStyle === b.id ? ' active' : ''}" data-pb="${b.id}">${b.name}</button>`
      ).join('');
      bar.innerHTML = `${arenaBtns}<span class="preview-sep"></span>${ballBtns}`;

      bar.querySelectorAll<HTMLButtonElement>('[data-pa]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.pa as typeof meta.profile.selectedArena;
          meta.selectOrBuyArena(id);
          arena.setArenaTheme(id);
          renderBar();
        });
      });
      bar.querySelectorAll<HTMLButtonElement>('[data-pb]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.pb as typeof meta.profile.selectedBallStyle;
          meta.selectOrBuyBallStyle(id);
          arena.setBallStyle(id);
          renderBar();
        });
      });
    };
    renderBar();
    document.getElementById('app')!.appendChild(bar);
  }
