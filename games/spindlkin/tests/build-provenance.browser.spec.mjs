import {test,expect} from '@playwright/test';

test('every Spindlkin preview exposes a reliable commit and branch and opt-in build stamp',async({page})=>{
 await page.goto('/?buildInfo=1');
 const identity=await page.evaluate(()=>({
  commit:document.documentElement.dataset.spindlkinCommit,
  branch:document.documentElement.dataset.spindlkinBranch
 }));
 expect(identity.commit).toBeTruthy();
 expect(identity.branch).toBeTruthy();
 const label=page.locator('#spindlkin-build-id');
 await expect(label).toBeVisible();
 await expect(label).toContainText(identity.branch);
 await expect(label).toContainText(identity.commit.slice(0,12));
 await page.goto('/');
 await expect(page.locator('#spindlkin-build-id')).toHaveCount(0);
});
