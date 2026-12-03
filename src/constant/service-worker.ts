export function registerServiceWorker(): void {
  if (process.env.NODE_ENV !== 'production') return // em dev o SW cacheia módulos do Vite e congela tree antiga
  if (!('serviceWorker' in navigator)) return

  const register = () => {
    navigator.serviceWorker
      .register('/service-worker.js')
      .then(registration => {
        console.log('SW registered: ', registration.scope)
      })
      .catch(registrationError => {
        console.log('SW registration failed: ', registrationError)
      })
  }

  // Registrando dentro de um listener de 'load' anexado durante o mount, o
  // callback nunca rodava: neste app o evento load dispara ANTES do React
  // montar/rodar effects (medido: load em 36 ms, effect em 68 ms) — o registro
  // era código morto e o único SW ativo no browser do usuário era o de uma era
  // antiga do código. Se o load já foi, registra na hora; um register() a cada
  // visita também dispara o update check do navegador (só isso tira o usuário
  // do SW velho antes das 24 h do check automático).
  if (document.readyState === 'complete') {
    register()
  } else {
    window.addEventListener('load', register, { once: true })
  }
}
