import {App} from '@capacitor/app'
import {registerPlugin,SystemBars} from '@capacitor/core'
import {ScreenOrientation} from '@capacitor/screen-orientation'

const copies=registerPlugin('GameCopies')
export const saveFile=code=>copies.save({code})
export const rotate=lock=>lock?ScreenOrientation.lock({orientation:'landscape'}):ScreenOrientation.unlock()

export function connect(game,pauseOnLeave){
  App.addListener('pause',pauseOnLeave)
  App.addListener('resume',()=>SystemBars.hide())
  App.addListener('backButton',()=>{
    const h=game.hud
    // The lexicon and the quiz can sit above another modal. Let their
    // own cancel handlers restore the previous page and the pause state.
    const dialog=[...document.querySelectorAll('dialog[open]')].at(-1)
    if(dialog&&dialog.id!=='modal'){
      dialog.dispatchEvent(new Event('cancel',{cancelable:true}))
    }else if(h.page==='saves')h.open('app')
    else if(h.page==='app')h.open('pause')
    else if(h.page==='pause'||h.page==='result'||h.g.trip?.swap)App.minimizeApp()
    else if(dialog)h.close()
    else if(game.street.active)game.street.exit()
    else if(h.deckOpen||h.placing||h.picked!==-1||h.spot!==-1)h.cancel()
    else h.open('pause')
  })
}
