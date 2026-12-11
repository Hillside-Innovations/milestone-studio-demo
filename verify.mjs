import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const url='https://hillside-innovations.github.io/milestone-studio-demo/'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
try {
for(const [size,width,height] of [['desktop',1440,1000],['mobile',390,844]]){
 const page=await browser.newPage({viewport:{width,height},isMobile:size==='mobile',hasTouch:size==='mobile'})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 const response=await page.goto(url)
 assert.equal(response.status(),200)
 await page.getByRole('heading',{name:'Project overview'}).waitFor()
 assert.equal(await page.locator('.card').count(),6)
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.screenshot({path:'screenshots/'+size+'.png',fullPage:true})
 await page.getByRole('button',{name:/Simulate incoming email/}).click()
 await page.getByRole('button',{name:/Client approves drawings/}).click()
 await page.getByRole('button',{name:'Process email'}).click()
 await page.getByRole('button',{name:'View updated project'}).click()
 await page.getByText('Source email',{exact:true}).first().click()
 assert.ok(await page.getByText(/John, the revised Alder House drawings/).isVisible())
 await page.reload()
 assert.ok(await page.locator('.card').first().getByText('Prepare the permit submission').isVisible())
 await page.getByRole('button',{name:'Today',exact:true}).click()
 await page.getByRole('button',{name:'John',exact:true}).click()
 await page.getByRole('checkbox').first().check()
 await page.getByRole('button',{name:'Briefing',exact:true}).click()
 assert.ok(await page.getByText('You’re caught up for today.').isVisible())
 await page.getByRole('button',{name:'Reset demo'}).click()
 await page.getByRole('button',{name:'Restore demo'}).click()
 assert.ok(await page.locator('.card').first().getByText('Approve the drawing set').isVisible())
 assert.deepEqual(errors,[])
 assert.equal((await page.request.get(await page.locator('meta[property="og:image"]').getAttribute('content'))).status(),200)
 console.log(size+' live checks passed');await page.close()
}
}finally{await browser.close()}
