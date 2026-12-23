const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { _electron } = require('playwright-core')

async function openTestApp(t, {keepVisible = false} = {}) {
  const build = path.resolve(__dirname, '../build')
  fs.mkdirSync(build, { recursive: true })
  const profile = fs.mkdtempSync(path.join(build, 'test-profile-'))
  const { ELECTRON_RUN_AS_NODE, SERAC_TEST_EXE, ...env } = process.env
  const desktop = await _electron.launch({
    env, executablePath: SERAC_TEST_EXE || require('electron'),
    args: ['--user-data-dir=' + profile, '--disable-backgrounding-occluded-windows',
      ...(SERAC_TEST_EXE ? [] : [path.resolve(__dirname, '..')])]
  })
  t.after(async () => {
    await desktop.close()
    if (path.dirname(profile) === build && path.basename(profile).startsWith('test-profile-')) {
      fs.rmSync(profile, { recursive: true, maxRetries: 3 })
    }
  })
  const page = await desktop.firstWindow()
  const identity = await desktop.evaluate(async ({ app, BrowserWindow }, keepVisible) => {
    const win = BrowserWindow.getAllWindows()[0]
    if (!win.isVisible()) await new Promise(resolve => win.once('show', () => resolve()))
    if (!keepVisible) {
      // Hiding a native window suspends frames needed for transitions and click checks.
      win.webContents.setBackgroundThrottling(false)
      win.setIgnoreMouseEvents(true)
      win.setOpacity(0)
      win.blur()
    }
    return [app.getName(), app.getPath('userData'), app.getPath('sessionData')]
  }, keepVisible)
  assert.deepEqual(identity, ['AIryan Serac Project Matrix', profile, profile])
  const errors = []
  page.on('pageerror', error => errors.push(error))
  page.setDefaultTimeout(6000)
  const el = selector => page.locator(selector)
  const click = selector => el(selector).click()
  const view = async name => {
    const tab = `[data-view="${name}"]`
    await click(tab)
    // The browser captures the outgoing view before the new tab becomes active.
    await el(tab + '[aria-pressed=true]').waitFor()
  }
  const restore = async file => {
    const chooser = page.waitForEvent('filechooser')
    await page.keyboard.press('Control+Shift+o')
    await (await chooser).setFiles(file)
    await click('#confirm')
  }
  await el('.card').first().waitFor()
  const backup = async filename => {
    const file = path.join(profile, filename)
    await desktop.evaluate(({ session }, destination) => {
      session.defaultSession.once('will-download', (_, item) => item.setSavePath(destination))
    }, file)
    await page.keyboard.press('Control+Shift+s')
    for (let i = 0; i < 60 && !fs.existsSync(file); i++) {
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    return file
  }
  return { page, desktop, profile, errors, el, click, view, restore, backup }
}

test('launch and relaunch maximize within the Windows work area with title bar controls', async t => {
  const {page, desktop, el} = await openTestApp(t, {keepVisible:true})
  const windowState = () => desktop.evaluate(({BrowserWindow,screen})=>{
    const win = BrowserWindow.getAllWindows()[0]
    const content = win.getContentBounds()
    return {
      maximized:win.isMaximized(), fullScreen:win.isFullScreen(),
      controls:win.isClosable() && win.isMinimizable() && win.isMaximizable(),
      content, workArea:screen.getDisplayMatching(content).workArea
    }
  })
  const initial = await windowState()
  assert.equal(initial.maximized,true)
  assert.equal(initial.fullScreen,false)
  assert.equal(initial.controls,true)
  const {content,workArea} = initial
  // The native title bar sits above the page. Account for fractional display scaling.
  assert.ok(content.y > workArea.y)
  assert.ok(Math.abs(content.x - workArea.x) <= 1)
  assert.ok(Math.abs(content.width - workArea.width) <= 1)
  assert.ok(Math.abs(content.y + content.height - workArea.y - workArea.height) <= 1)
  await page.keyboard.press('Escape')
  assert.deepEqual(await windowState(),initial)
  await el('#query').fill('Inspection')
  await desktop.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].unmaximize())
  assert.equal((await windowState()).maximized,false)
  await desktop.evaluate(({app})=>app.emit('second-instance'))
  assert.deepEqual(await windowState(),initial)
  assert.equal(await el('#query').inputValue(),'Inspection')
})

test('startup opens the vault once, supports skipping and respects reduced motion', async t => {
  const {page, desktop, el, click, view, errors} = await openTestApp(t)
  // Exercise a fresh navigation without throttling frames.
  const launch = key => desktop.evaluate(({app, BrowserWindow}, key) => {
    const window = BrowserWindow.getAllWindows()[0]
    return window.loadFile(app.getAppPath() + '/index.html', {query:{key}})
  }, key)
  const intro = el('#vault-startup')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await launch('automatic')
  assert.equal(await el('#v-status').textContent(), 'locked')
  const boardBox = await el('#projects').boundingBox()
  await el('#v-status').filter({hasText:'open'}).waitFor()
  assert.deepEqual(await el('#vault-startup .indicator').evaluateAll(nodes=>
    nodes.map(n=>Number(n.getAttribute('opacity')) < .15)), [true,true,true,true,true])
  await page.waitForFunction(()=>document.querySelector('#v-leaf')?.transform.baseVal[0].matrix.b < -.4)
  await intro.waitFor({state:'detached',timeout:3000})
  assert.deepEqual(await el('#projects').boundingBox(),boardBox)
  await view('future')
  await view('board')
  assert.equal(await intro.count(),0)
  await page.reload()
  assert.equal(await intro.count(),0)
  await launch('skip')
  await page.keyboard.press('Escape')
  assert.equal(await intro.count(),0)
  await launch('click')
  await click('#vault-startup')
  assert.equal(await intro.count(),0)
  assert.ok(await el('#panel').isHidden())
  await launch('motion-change')
  await page.emulateMedia({reducedMotion:'reduce'})
  await intro.waitFor({state:'detached'})
  await launch('reduced')
  assert.equal(await intro.count(),0)
  assert.ok(await el('#projects').isVisible())
  assert.deepEqual(errors,[])
})

test('analytics keeps the heading and both filters aligned above the cards', async t => {
  const {page, el, click, view, errors} = await openTestApp(t)
  await page.emulateMedia({reducedMotion:'reduce'})
  await view('analytics')
  for (const width of [1380, 750, 400]) {
    await page.setViewportSize({width, height:760})
    const [heading, department, year, cards] = await Promise.all(
      ['#report-heading', '#department-filter', '#year', '.metrics'].map(s => el(s).boundingBox())
    )
    assert.equal(department.y, year.y)
    assert.equal(department.height, year.height)
    assert.ok(department.x + department.width < year.x)
    // Fractional Windows display scaling can introduce subpixel rounding.
    assert.ok(Math.abs(year.x + year.width - (cards.x + cards.width)) < 0.5)
    assert.equal(heading.x, cards.x)
    if (width >= 750) {
      assert.ok(Math.abs(heading.y + heading.height / 2 - (year.y + year.height / 2)) < 0.5)
      assert.ok(heading.x + heading.width < department.x)
    }
    assert.ok(cards.y > year.y + year.height && cards.y - year.y - year.height <= 20)
  }
  const previous = await el('#year option').nth(1).innerText()
  await el('#department-filter').selectOption('Project Management')
  await click('[data-month="0"]')
  await el('#year').selectOption(previous)
  assert.equal(await el('#department-filter').inputValue(), 'Project Management')
  assert.equal(await el('.stat:first-child span').innerText(), 'Delivered in ' + previous)
  assert.equal(await el('[data-month][aria-pressed=true]').count(), 0)
  await view('board')
  assert.ok(await el('#year').isHidden())
  assert.ok(await el('#report-heading').isHidden())
  await el('#department-filter').selectOption('')
  await view('analytics')
  assert.equal(await el('#year').inputValue(), previous)
  await click('#clear-examples')
  await click('#confirm')
  assert.equal(await el('#clear-examples').count(), 0)
  await page.reload()
  await el('[data-view=board][aria-pressed=true]').waitFor()
  assert.equal(await el('.card').count(), 0)
  assert.deepEqual(errors, [])
})

test('future projects stay separate until moved to the board', async t => {
  const { page, profile, errors, el, click, view, restore, backup: exportFile } = await openTestApp(t)
  const old = path.join(profile, 'v1.json')
  fs.writeFileSync(old, JSON.stringify([{
    name: 'Current work', description: '', department: 'IT', lane: 0, steps: [], image: 2
  }]))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1380, height: 680 })
  const layout = () => page.evaluate(() =>
    ['header', 'h1', '#create', '#views', 'main'].map(selector => {
      const element = document.querySelector(selector)
      const { x, y, width, height } = element.getBoundingClientRect()
      return [x, y, width, height, element.clientWidth]
    })
  )
  const baseline = await layout()
  assert.ok(await el('main').evaluate(main => {
    main.scrollTop = 200
    return main.scrollTop > 0
  }))
  assert.deepEqual(await layout(), baseline)
  await view('future')
  assert.deepEqual(await layout(), baseline)
  await page.evaluate(() => Promise.allSettled(document.getAnimations().map(a => a.finished)))
  assert.deepEqual(await layout(), baseline)
  // Sample the crossfade after the outgoing animation ends. The old snapshot
  // must stay transparent until the browser removes both snapshots.
  const opacities = await page.evaluate(async () => {
    document.querySelector('[data-view=analytics]').click()
    const transition = pageTransition
    await transition.ready
    for (const animation of document.getAnimations()) {
      if (!animation.effect.pseudoElement?.startsWith('::view-transition')) continue
      animation.pause()
      animation.currentTime = 180
    }
    const values = ['old', 'new'].map(kind => Number(getComputedStyle(
      document.documentElement, `::view-transition-${kind}(workspace)`
    ).opacity))
    transition.skipTransition()
    await transition.finished
    return values
  })
  assert.equal(opacities[0], 0)
  assert.ok(opacities[1] > 0.9)
  await page.evaluate(() => {
    for (const view of ['analytics', 'board', 'future', 'board']) {
      document.querySelector(`[data-view="${view}"]`).click()
    }
  })
  await el('[data-view=board][aria-pressed=true]').waitFor()
  assert.deepEqual(await layout(), baseline)
  assert.equal(await el('main').evaluate(main => main.scrollTop), 0)
  await restore(old)
  assert.equal(await el('.card .preset-logo').count(), 1)
  await el('#query').fill('Current')
  await view('future')
  assert.ok(await el('#future-empty').isVisible())
  assert.equal(await el('#future-query').inputValue(), '')
  await click('#create')
  await el('#name').fill('  Packaging <review>  ')
  await el('#description').fill('Discuss with the operations team')
  await el('#department').selectOption('Engineering')
  await click('#future-editor .primary')
  assert.equal(await el('.idea-name strong').innerText(), 'Packaging <review>')
  assert.match(await el('.idea-name .department-logo').getAttribute('style'), /engineering\.svg/)
  await click('.idea-name')
  await el('#name').fill('Packaging review')
  await click('#future-editor .primary')
  await el('#future-department').selectOption('IT')
  assert.equal(await el('#future-list li').count(), 0)
  await click('#future-empty button')
  await el('#future-query').fill('operations')
  assert.equal(await el('#future-list li').count(), 1)
  await view('board')
  assert.equal(await el('#query').inputValue(), 'Current')
  await el('#query').fill('')
  assert.equal(await el('.card').count(), 1)
  await view('analytics')
  assert.equal(await el('.workload b').innerText(), '1')
  assert.match(await el('.stat:last-child small').innerText(), /0 of 1 projects/)

  const backup = await exportFile('backup.json')
  assert.equal(JSON.parse(fs.readFileSync(backup)).length, 2)
  await page.reload()
  await view('future')
  await click('#future-list .options')
  await click('#menu .danger')
  await click('#confirm')
  assert.ok(await el('#future-empty').isVisible())
  await restore(backup)
  await click('.promote')
  assert.equal(await el('#stage').inputValue(), '1')
  await click('#cancel')
  assert.equal(await el('#future-list li').count(), 1)
  await click('.promote')
  await el('#stage').selectOption('0')
  await el('#initial').fill('Collect feedback')
  await click('#editor .primary')
  await el('#projects').waitFor()
  assert.equal(await el('.card').count(), 2)
  assert.equal(await el('.card h3').first().innerText(), 'Packaging review')
  assert.equal(await el('.card .department').first().innerText(), 'Engineering')
  assert.match(await el('.card .department-logo').first().getAttribute('style'), /engineering\.svg/)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await view('future')
  assert.equal(await el('#future-list li').count(), 0)
  assert.equal(await page.evaluate(() => document.getAnimations().filter(a =>
    a.effect.pseudoElement?.startsWith('::view-transition') || a.effect.target.matches('main')
  ).length), 0)
  await view('analytics')
  assert.equal(await el('.stat:nth-child(3) strong').innerText(), '2')
  assert.deepEqual(errors, [])
})

test('Mind Map saves formatted pages, searches them and restores both backup formats', async t => {
  const {page, profile, errors, el, click, view, restore, backup} = await openTestApp(t)
  const key = key => page.keyboard.press(key)
  const type = value => page.keyboard.type(value)
  const title = el('#page-title')
  const rows = el('.page-row')
  const content = el('#page-body .ql-editor')
  const initialCount = await el('.card').count()
  assert.deepEqual(await el('#views button').allTextContents(), ['Board','Mind Map','Future Projects','Analytics'])
  await view('mind-map')
  await page.emulateMedia({ reducedMotion:'reduce' })
  assert.equal(await el('#create').innerText(), 'New page')
  assert.ok(await el('#delete-page').isDisabled())
  await click('#create')
  await type('Pilot <notes>')
  await key('Enter')
  await click('.ql-header[value="2"]')
  await type('Planning')
  await key('Enter')
  await key('Control+b')
  await type('Review')
  await key('Control+b')
  await type(' IT/AI')
  await key('Enter')
  await click('.ql-list[value=check]')
  await type('Meet with ops')
  const line = await content.locator('li').boundingBox()
  await page.mouse.click(line.x + 7, line.y + 14)
  await content.locator('li[data-list=checked]').waitFor()
  await click('#pin-page')
  await key('Control+n')
  await type('Follow up')
  await key('Enter')
  await type('Another note')
  await view('board')
  assert.equal(await el('.card').count(), initialCount)
  assert.equal(await el('#query').inputValue(), '')
  await page.reload()
  await view('mind-map')
  assert.equal(await rows.count(), 2)
  assert.equal(await title.inputValue(), 'Follow up')
  assert.equal(await content.innerText(), 'Another note')
  assert.equal(await rows.first().locator('strong').innerText(), 'Pilot <notes>')
  await key('Control+f')
  await type('it/ai')
  assert.equal(await rows.count(), 1)
  await rows.first().click()
  await key('Control+z')
  assert.equal(await content.locator('h2').innerText(), 'Planning')
  assert.equal(await content.locator('strong').innerText(), 'Review')
  assert.equal(await content.locator('li[data-list=checked]').innerText(), 'Meet with ops')
  assert.equal(await el('#pin-page').getAttribute('aria-pressed'), 'true')
  await el('#page-search').fill('no match')
  assert.equal(await rows.count(), 0)
  await key('Escape')
  assert.equal(await rows.count(), 2)
  const file = await backup('notes.json')
  const data = JSON.parse(fs.readFileSync(file))
  assert.equal(data.pages.length, 2)
  assert.equal(data.projects.length, initialCount)
  await click('#delete-page')
  await click('#cancel')
  assert.equal(await rows.count(), 2)
  await click('#delete-page')
  await click('#confirm')
  assert.equal(await rows.count(), 1)
  await restore(file)
  assert.equal(await rows.count(), 2)
  await rows.first().click()
  assert.equal(await content.locator('li[data-list=checked]').count(), 1)
  const old = path.join(profile, 'projects-only.json')
  fs.writeFileSync(old, JSON.stringify([]))
  await restore(old)
  assert.equal(await rows.count(), 2)
  await view('board')
  assert.equal(await el('.card').count(), 0)
  // Fail before touching projects if a backup contains unsupported embeds.
  data.pages[0].content.unshift({insert:{image:'invalid'}})
  const invalid = path.join(profile, 'invalid.json')
  fs.writeFileSync(invalid, JSON.stringify(data))
  const chooser = page.waitForEvent('filechooser')
  await key('Control+Shift+o')
  await (await chooser).setFiles(invalid)
  await el('#toast').filter({hasText:'Unable to read'}).waitFor()
  assert.equal(await el('.card').count(), 0)
  await page.reload()
  await page.setViewportSize({width:750,height:540})
  await view('mind-map')
  await click('#browse-pages')
  assert.ok(await rows.first().isVisible())
  await rows.first().click()
  assert.ok(await el('#page-browser').isHidden())
  assert.equal(await title.inputValue(), 'Pilot <notes>')
  await title.fill('Last change')
  await page.reload()
  await view('mind-map')
  assert.equal(await title.inputValue(), 'Last change')
  assert.deepEqual(errors, [])
})

test('a long page scrolls independently and failed restores leave existing data intact', async t => {
  const {page, profile, errors, el, click, view, restore, backup} = await openTestApp(t)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.setViewportSize({width:750,height:540})
  await view('mind-map')
  await el('#page-title').fill('Field notes')
  await page.keyboard.press('Enter')
  const body = el('#page-body .ql-editor')
  await page.keyboard.insertText('Long line of notes. '.repeat(300))
  assert.ok(await body.evaluate(el => el.scrollHeight > el.clientHeight))
  assert.ok(await el('main').evaluate(el => el.scrollHeight <= el.clientHeight))
  await click('#create')
  await el('#page-title').fill('Scratchpad')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Control+z')
  assert.equal((await body.innerText()).trim(), '')
  await page.keyboard.type('Keep this line')
  await page.keyboard.press('Control+s')
  const file = await backup('saved.json')
  const data = JSON.parse(fs.readFileSync(file))
  data.pages[0].title = 'Replacement'
  data.projects = []
  const replacement = path.join(profile, 'replacement.json')
  fs.writeFileSync(replacement, JSON.stringify(data))
  await page.evaluate(() => {
    const set = Storage.prototype.setItem
    Storage.prototype.setItem = function(key, value) {
      if (key.includes('notebook')) throw new DOMException('Storage full','QuotaExceededError')
      return set.call(this,key,value)
    }
  })
  await restore(replacement)
  await el('#toast').filter({hasText:'could not save'}).waitFor()
  assert.equal(await el('#page-title').inputValue(), 'Scratchpad')
  await page.keyboard.press('Control+f')
  await el('#page-search').fill('field')
  await click('.page-row')
  await el('#page-title').fill('More notes')
  await page.keyboard.press('Control+s')
  assert.match(await el('#page-status').innerText(), /Unsaved/)
  const recovery = JSON.parse(fs.readFileSync(await backup('recovery.json')))
  assert.ok(recovery.pages.some(p => p.title === 'More notes'))
  await page.reload()
  assert.ok(await el('.card').count() > 0)
  await view('mind-map')
  assert.equal(await el('#page-title').inputValue(), 'Scratchpad')
  assert.equal(await body.innerText(), 'Keep this line')
  assert.deepEqual(errors, [])
})

test('project logos follow department colors and respect explicit overrides', async t => {
  const { page, profile, errors, el, click, view, restore } = await openTestApp(t)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const icons = {
    AI: 'ai', 'Quick Win': 'quick-win', 'Accounting/Finance': 'finance',
    Engineering: 'engineering', 'Project Management': 'project-management', IT: 'it', Other: 'other'
  }
  const choose = department => el('#department').selectOption(department)
  const preview = async symbol => {
    const actual = await el('#preview .department-logo').evaluate(element =>
      getComputedStyle(element, '::before').maskImage)
    assert.ok(actual.includes('/icons/' + symbol + '.svg'), actual)
  }
  const edit = async () => {
    await click('.card h3 button')
    await click('#edit')
  }
  const save = async () => {
    await click('#editor .primary')
    await click('#finish')
  }
  const old = path.join(profile, 'legacy-project.json')
  fs.writeFileSync(old, JSON.stringify([{
    name: 'Default', description: '', department: 'Engineering', lane: 0, steps: [], image: 0
  }]))
  await restore(old)
  assert.equal(await el('.card .department-logo').count(), 1)
  await edit()
  for (const [department, symbol] of Object.entries(icons)) {
    await choose(department)
    await preview(symbol)
    assert.equal(await el(`#future-department option:text-is("${department}")`).count(), 1)
  }
  for (const department of ['Supply Chain', 'Human Resources']) {
    await choose(department)
    assert.ok(await el('#preview .preset-logo').isVisible())
  }
  await choose('AI')
  await save()
  await page.reload()
  await el('.card .department-logo').waitFor()
  await edit()
  await preview('ai')
  await click('[data-art="0"]')
  await choose('Supply Chain')
  await save()
  await page.reload()
  await el('.preset-logo').waitFor()
  const colors = await el('.card').evaluate(card =>
    ['.preset-logo', '.department', '.track div'].map((selector, i) => {
      const css = getComputedStyle(card.querySelector(selector))
      return i === 2 ? css.backgroundColor : css.color
    }))
  assert.equal(new Set(colors).size, 1)
  await edit()
  await choose('Other')
  assert.ok(await el('#preview .preset-logo').isVisible())
  await choose('Quick Win')
  assert.ok(await el('#preview .preset-logo').isVisible())
  await click('#remove-logo')
  await preview('quick-win')
  await el('#logo-file').setInputFiles(path.resolve(__dirname, '../serac-icon.png'))
  const src = await el('#preview .custom-logo').getAttribute('src')
  assert.match(src, /^data:image\/webp;base64,/)
  await choose('Other')
  assert.equal(await el('#preview .custom-logo').getAttribute('src'), src)
  await choose('IT')
  assert.equal(await el('#preview .custom-logo').getAttribute('src'), src)
  await save()
  await page.reload()
  assert.equal(await el('.card .custom-logo').getAttribute('src'), src)
  await edit()
  await click('#remove-logo')
  await preview('it')
  await click('#cancel')
  await click('#finish')
  assert.equal(await el('.card .custom-logo').getAttribute('src'), src)
  await edit()
  await click('#remove-logo')
  await choose('Quick Win')
  await el('#stage').selectOption('3')
  await save()
  await view('analytics')
  assert.match(await el('.delivery .department-logo').getAttribute('style'), /quick-win\.svg/)
  await el('#department-filter').selectOption('AI')
  assert.equal(await el('.delivery').count(), 0)
  await el('#department-filter').selectOption('Quick Win')
  assert.equal(await el('.delivery').count(), 1)
  assert.deepEqual(errors, [])
})

test('Other automatically uses 007 across views and keeps manual choices', async t => {
  const {page, profile, el, click, view, restore, errors} = await openTestApp(t)
  await page.emulateMedia({reducedMotion:'reduce'})
  const old = path.join(profile, 'other.json')
  fs.writeFileSync(old, JSON.stringify([{
    name:'Existing project', department:'Other', description:'', image:0, lane:3, steps:[]
  }]))
  await restore(old)
  const logo = '[data-symbol="other"]'
  assert.ok(await el('.card ' + logo).isVisible())
  await click('.card h3 button')
  assert.ok(await el('#heading ' + logo).isVisible())
  await click('#finish')
  await view('analytics')
  assert.ok(await el('.delivery ' + logo).isVisible())
  await view('future')
  await click('#create')
  assert.equal(await el('#department').inputValue(), 'Other')
  assert.ok(await el('#preview ' + logo).isVisible())
  await el('#name').fill('Later')
  await click('[data-art="0"]')
  await click('#future-editor .primary')
  await page.reload()
  await view('future')
  assert.ok(await el('.idea-name .preset-logo').isVisible())
  await click('.idea-name')
  await click('#remove-logo')
  assert.ok(await el('#preview ' + logo).isVisible())
  await click('#future-editor .primary')
  assert.ok(await el('.idea-name ' + logo).isVisible())
  await click('.idea-name')
  await el('#department').selectOption('IT')
  assert.ok(await el('#preview [data-symbol="it"]').isVisible())
  await click('#future-editor .primary')
  assert.equal(await el('.idea-name ' + logo).count(), 0)
  assert.deepEqual(errors, [])
})
