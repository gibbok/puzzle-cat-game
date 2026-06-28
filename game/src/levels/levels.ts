import { initLevel1 } from './level-1'
import { initLevel2 } from './level-2'
import { initLevel3 } from './level-3'
import { initLevel4 } from './level-4'
import { initLevel5 } from './level-5'

export const levels: Record<string, () => void> = {
    level1: initLevel5,
    level2: initLevel2,
    level3: initLevel3,
    level4: initLevel4,
    level5: initLevel1,
}
