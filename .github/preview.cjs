const { existsSync, readFileSync } = require('node:fs')
const { join } = require('node:path')

const screens = [
  ['initial', 'Initial screen'],
  ['idle', 'Idle'],
  ['after-space', 'After SPACE'],
]

function screen(directory, [file, label]) {
  const path = join(directory, file + '.png')
  if (!existsSync(path)) return `<section><h2>${label}</h2><p>No capture</p></section>`

  const png = readFileSync(path, 'base64')
  return `<section><h2>${label}</h2>
    <button aria-label="Enlarge ${label}" aria-expanded="false">
      <img alt="${label}" src="data:image/png;base64,${png}">
    </button></section>`
}

function report(sha, passed) {
  const directory = join(process.env.RUNNER_TEMP, 'results', 'build')

  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>JNEXT screenshots</title>
<style>
  :root { color-scheme: light dark; font: 15px system-ui, sans-serif }
  body { margin: 1rem }
  header { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center }
  h1 { font-size: 1.2rem; margin: 0 }
  h2 { font-size: 1rem; font-weight: 500 }
  strong { color: light-dark(#b42318, #ff9389) }
  .pass { color: light-dark(#116329, #63dc89) }
  main { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin: 1rem 0 }
  @media (max-width: 660px) { main { grid-template-columns: 1fr } }
  button { width: 100%; padding: 0; border: 0; cursor: zoom-in }
  img { display: block; width: 100%; image-rendering: pixelated }
  section:has([aria-expanded=true]) { grid-column: 1 / -1 }
  button[aria-expanded=true] { cursor: zoom-out; max-width: 960px }
</style>
<header>
  <h1>JNEXT</h1>
  ${passed ? '<strong class="pass">Tests passed</strong>' : '<strong>Build or tests failed</strong>'}
  <code>${sha.slice(0, 7)}</code>
</header>
<main>${screens.map(item => screen(directory, item)).join('\n')}</main>
<footer>Select a screenshot to zoom. Open <b>JNEXT downloads</b> for files and logs.</footer>
<script>
  for (const button of document.querySelectorAll('button')) {
    button.onclick = () => {
      const zoom = button.getAttribute('aria-expanded') === 'false'
      button.setAttribute('aria-expanded', zoom)
      button.setAttribute('aria-label', (zoom ? 'Shrink ' : 'Enlarge ') + button.firstElementChild.alt)
    }
  }
</script>
</html>`
}

module.exports = async ({ github, context }) => {
  const pr = context.payload.pull_request
  const target = { ...context.repo, pull_number: pr.number }
  // A slow run or a rerun of an earlier commit must not replace newer results.
  const { data: current } = await github.rest.pulls.get(target)
  if (current.state !== 'open' || current.head.sha !== pr.head.sha) return

  const publish = (name, type, body) =>
    github.request('PUT /repos/{owner}/{repo}/pulls/{pull_number}/artifacts/{name}', {
      ...target, name, type, body, commit_oid: pr.head.sha,
    })

  const { TEST_RESULT, RESULTS_URL, PROGRAM_URL } = process.env
  const passed = TEST_RESULT === 'success'
  await publish('JNEXT screenshots', 'embedded_html', report(pr.head.sha, passed))

  // GitHub's HTML preview blocks navigation. Markdown lets reviewers open the links.
  const run = `${context.payload.repository.html_url}/actions/runs/${context.runId}`
  const links = [`[View workflow run](${run})`]
  if (RESULTS_URL) links.push(`[Logs and screenshots](${RESULTS_URL})`)
  if (passed && PROGRAM_URL) links.push(`[Download hello.nex](${PROGRAM_URL})`)
  await publish('JNEXT downloads', 'generic', links.join(' · '))
}
