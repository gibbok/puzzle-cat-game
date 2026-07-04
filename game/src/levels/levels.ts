import { initLevel1 } from './level-1'
import { initLevel2 } from './level-2'
import { initLevel10 } from './level-10'
import { initLevel4 } from './level-4'
import { initLevel5 } from './level-5'
import { initLevel6 } from './level-6'
import { initLevel7 } from './level-7'
import { initLevel8 } from './level-8'
import { initLevel9 } from './level-9'
import { initLevel3 } from './level-3'

export const levels: Record<string, () => void> = {
    level1: initLevel9,
    level2: initLevel2,
    level3: initLevel3,
    level4: initLevel4,
    level5: initLevel5,
    level6: initLevel6,
    level7: initLevel7,
    level8: initLevel8,
    level9: initLevel9,
    level10: initLevel10,
}
