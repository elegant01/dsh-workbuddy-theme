import { installStyle, probe } from './styles.js'
import { applySessionListDensity } from './appearance.js'

    export function installStructure() {
      const removeStyle = installStyle()
      const stopProbe = probe()
      applySessionListDensity()
      return () => {
        stopProbe()
        removeStyle()
        document.documentElement.removeAttribute('data-dsh-wb')
        document.documentElement.removeAttribute('data-dsh-wb-density')
        document.documentElement.removeAttribute('data-dsh-wb-session-density')
      }
    }
