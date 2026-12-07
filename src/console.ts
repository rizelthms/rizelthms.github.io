/** A note for the people who open devtools on portfolios. Hi. */
export function greetDevelopers(storyCount: number) {
  const api = {
    hello() {
      location.href = 'mailto:rizel.a@icloud.com?subject=Saw%20your%20CV'
      return 'Opening your mail client…'
    },
    source: 'https://github.com/rizelthms/rizelthms.github.io',
    reset() {
      localStorage.removeItem('annotated:found')
      localStorage.removeItem('annotated:theme')
      location.reload()
    },
  }
  Object.assign(window, { rizel: api })
  console.log(
    '%c rizel %c thomas ',
    'background:#ff4fa3;color:#fff;font:700 14px monospace;padding:4px 6px;border-radius:4px 0 0 4px',
    'background:#1d1b22;color:#fff;font:700 14px monospace;padding:4px 6px;border-radius:0 4px 4px 0',
  )
  console.log(
    `Hey, you opened the console. ${storyCount} stories are hidden in the CV.\n\n` +
      '  rizel.hello()   write me an email\n' +
      '  rizel.source    read the code\n' +
      '  rizel.reset()   forget your progress and theme\n',
  )
}
