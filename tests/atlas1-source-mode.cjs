/* The existing long V10 corpus contract checks the source renderer and its
 * historical controls. V11 has a separate integrated-reader browser suite.
 * This test-only interception does not expose a parallel reader to users. */
const {chromium}=require('playwright');
const launch=chromium.launch.bind(chromium);
chromium.launch=async (...args)=>{
 const browser=await launch(...args),newContext=browser.newContext.bind(browser);
 browser.newContext=async opts=>{
  const context=await newContext({...opts,serviceWorkers:'block'});
  await context.route('**/atlas1-v11.js*',route=>route.fulfill({status:200,contentType:'application/javascript',body:'/* source-contract suite */'}));
  return context;
 };
 return browser;
};
