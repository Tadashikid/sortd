import {afterEach,describe,expect,it,vi} from 'vitest';
import {load,seed} from './demo';
afterEach(()=>vi.unstubAllGlobals());
describe('dark-only appearance',()=>{
 it('starts entirely in graphite',()=>{const s=seed();expect(s.profile.theme).toBe('dark');expect(s.profile.palette).toBe('graphite')});
 it('migrates old appearance without losing personal data',()=>{
  const s=seed();s.auth=true;s.profile.theme='light';s.profile.palette='riviera';s.profile.name='Test profile';
  const saved=JSON.stringify(s);
  vi.stubGlobal('localStorage',{getItem:()=>saved});
  const next=load();
  expect(next.profile.theme).toBe('dark');expect(next.profile.palette).toBe('graphite');
  expect(next.expenses).toEqual(s.expenses);expect(next.groups).toEqual(s.groups);expect(next.auth).toBe(true);expect(next.profile.name).toBe('Test profile');
 })
});
