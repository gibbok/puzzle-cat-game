import { initLevel1 } from './level-1'
import { initLevel2 } from './level-2'
import { initLevel3 } from './level-3'

export const levels: Record<string, () => void> = {
    level1: initLevel3,
    level2: initLevel2,
    level3: initLevel1,
}
