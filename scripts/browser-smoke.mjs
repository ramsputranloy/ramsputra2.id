import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';

const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','pipe']});
let browser;
try {
  const [output]=await once(server.stdout,'data');
  const base=output.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
  browser=await chromium.launch({
    executablePath:process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless:true,args:['--use-angle=swiftshader'],
  });
  await mkdir('.preview',{recursive:true});
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.waitForTimeout(1800);
  await page.screenshot({path:'.preview/desktop.png'});
  assert.equal(await page.locator('h1').innerText(),'Rama\nPutra.');
  await page.getByRole('button',{name:'Expand 3D emblem'}).click();
  await page.locator('[data-action="emblem-material"]').click();
  assert.equal(await page.locator('[data-action="emblem-material"]').innerText(),'Ob');
  await page.locator('[data-action="emblem-material"]').click();
  await page.locator('[data-action="emblem-material"]').click();
  await page.locator('.emblem-surface').focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(400);
  await page.screenshot({path:'.preview/emblem.png'});
  await page.getByRole('button',{name:'Pause emblem motion'}).click();
  await page.getByRole('button',{name:'Return to portrait'}).click();
  await page.getByRole('button',{name:'View full portrait'}).click();
  await page.locator('#image-dialog img').waitFor();
  await page.getByRole('button',{name:'Next'}).click();
  assert.match(await page.locator('#image-title').innerText(),/Gimbal/);
  await page.getByRole('button',{name:'Close image viewer'}).click();
  await page.getByRole('button',{name:'Index',exact:false}).click();
  await page.getByPlaceholder('Find a section').fill('terminal');
  await page.locator('#index-list button').click();
  await page.locator('#command').fill('skills');
  await page.locator('#command').press('Enter');
  assert.match(await page.locator('.terminal-output').innerText(),/JavaScript/);
  await page.locator('[data-study="1"]').click();
  await page.getByRole('button',{name:'Project details'}).click();
  assert.match(await page.locator('#study-detail').innerText(),/S.O.S. Sampah/);
  await page.locator('#study-dialog [data-close]').click();
  await page.locator('#projects').scrollIntoViewIfNeeded();
  await page.waitForTimeout(650);
  await page.locator('#projects').screenshot({path:'.preview/projects.png'});
  await page.locator('#skills').scrollIntoViewIfNeeded();
  await page.waitForTimeout(650);
  await page.locator('#skills').screenshot({path:'.preview/skills.png'});
  await page.locator('#bedroom').scrollIntoViewIfNeeded();
  await page.waitForTimeout(650);
  await page.locator('#bedroom').screenshot({path:'.preview/bedroom-section.png'});
  await page.locator('[data-theme-pick="cyber"]').click();
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'cyber');
  await page.locator('[data-theme-pick="copper"]').click();
  await page.locator('#experience [data-image="gimbal"]').click();
  await page.locator('#image-dialog img').waitFor();
  await page.getByRole('button',{name:'Close image viewer'}).click();
  await page.locator('#personal').scrollIntoViewIfNeeded();
  await page.waitForTimeout(650);
  await page.locator('.signature-panel').screenshot({path:'.preview/autograph.png'});
  await page.getByRole('button',{name:'Play autograph'}).click();
  await page.locator('#image-dialog video').waitFor();
  await page.getByRole('button',{name:'Close image viewer'}).click();
  await page.getByRole('button',{name:'Open 3D bedroom'}).click();
  await page.locator('.room-canvas').waitFor({timeout:15000});
  await page.locator('[data-mood="cyber"]').click();
  await page.locator('[data-preset="desk"]').click();
  await page.getByRole('button',{name:'First person'}).click();
  await page.waitForTimeout(500);
  await page.screenshot({path:'.preview/room.png'});
  await page.locator('#room-dialog [data-close]').click();
  const weatherFixture={
    current:{time:'2026-12-21T14:15',temperature_2m:28.8,apparent_temperature:32,
      relative_humidity_2m:78,wind_speed_10m:8,precipitation:0,weather_code:3,is_day:1},
    hourly:{time:['2026-12-21T14:00','2026-12-21T15:00'],temperature_2m:[29,30],weather_code:[3,2]}
  };
  await page.route('https://api.open-meteo.com/**',route=>route.fulfill({json:weatherFixture}));
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('.weather-current').waitFor();
  assert.match(await page.locator('#weather-data').innerText(),/Overcast/);
  await page.route('https://api.open-meteo.com/**',route=>route.abort());
  await page.getByRole('button',{name:'Refresh'}).click();
  await page.getByRole('button',{name:'Retry'}).waitFor();
  const mobile=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  mobile.on('pageerror',e=>errors.push(e.message));
  await mobile.goto(base,{waitUntil:'domcontentloaded'});
  await mobile.waitForTimeout(1200);
  await mobile.screenshot({path:'.preview/mobile.png'});
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth),390);
  assert.deepEqual(errors,[]);
  console.log('Browser smoke checks passed.');
} finally {
  await browser?.close();
  server.kill();
}
