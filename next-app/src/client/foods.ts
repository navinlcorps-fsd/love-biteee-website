// Browser build of the food list: sets window.FOODS, exactly like the old public/foods.js.
import { FOODS } from '../engine/foods';
(window as unknown as { FOODS: typeof FOODS }).FOODS = FOODS;
