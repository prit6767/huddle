import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {earlyVisibility} from './early-visibility';

test('early visibility sends only a fixed event on eligible visible public pages',()=>{
 const sends:unknown[]=[];
 function check(pathname:string,document={},navigator={}){
  runInNewContext(earlyVisibility,{window:{},location:{pathname,origin:'https://huddle-hq.com'},document:{visibilityState:'visible',...document},navigator,fetch:(url:string,options:RequestInit)=>{sends.push([url,options]);return Promise.resolve({ok:true})}});
 }
 for(const path of ['/admin','/admin.html','/demo','/quote-demo/'])check(path);
 for(const opt of [{webdriver:true},{globalPrivacyControl:true},{doNotTrack:'1'}])check('/',{},opt);
 check('/',{visibilityState:'hidden'});check('/',{prerendering:true});
 assert.equal(sends.length,0);
 check('/');
 assert.deepEqual(JSON.parse(JSON.stringify(sends)),[['/api/analytics/tool-use',{method:'POST',credentials:'same-origin',keepalive:true,headers:{'X-Huddle-Event':'entry_visible'}}]]);
});
