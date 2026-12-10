// 2026-12-10-cm-stopped-paying: Studio Reel. Declares frames, scenes and sounds; lib/ does the rest. Usage: node build.mjs
import { reel } from '../lib/reel.mjs';

const R = reel();
const { K, C, at, win } = R;
R.frames([0 /* , at('first words of frame 2'), … from the locked storyboard */]);

R.cam.alternate();
// R.scene(1, [K.fade(48), K.statement('b1', 'Hook with a <m>marker</m> word', { top: 6, size: 10.5, in: 0.2, swipe: 0.9 })]);

R.captions({ hide: [] });
// R.fx('fx-pop1', 'pop-light', 1.2);
// R.music('assets/music/music-a.mp3');
R.write();
