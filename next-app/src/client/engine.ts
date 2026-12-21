// Browser build of the plan engine: sets window.LB, exactly like the old public/engine.js.
import { LB } from '../engine/engine';
(window as unknown as { LB: typeof LB }).LB = LB;
