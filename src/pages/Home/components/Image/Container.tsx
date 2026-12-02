import { perfil } from '@/assets/Image/export-images'
import { ProfileImage } from './Container.style'

function Container() {
  return (
    <ProfileImage
      src={perfil}
      alt='imagem de Erik lima'
      /* Hero e LCP da Home: chega na tela só depois do primeiro render do app —
         lazy atrasa a descoberta/cria load delay (auditoria LCP do Lighthouse). */
      loading='eager'
      fetchpriority='high'
    />
  )
}

export default Container
