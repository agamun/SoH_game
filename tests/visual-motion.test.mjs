import test from 'node:test';
import assert from 'node:assert/strict';
import {pulse,poseFor,pathFor,motions} from '../src/sprites.js';
import {existsSync} from 'node:fs';
test('custom motion and duration are visual only',()=>{const a={hp:100};pulse(a,'attack','none',{motion:'iai',effect:'fire',duration:300});const pose=poseFor(a,100,'battle',true);assert.equal(pose.effect,'fire');assert.match(pathFor(a,pose,new Map(),true),/iai.webp$/);assert.equal(poseFor(a,401,'battle',true).kind,'idle');assert.equal(a.hp,100)});
test('all selectable motion assets exist',()=>{for(const motion of Object.keys(motions)){const path=pathFor({}, {kind:'attack',motion},new Map(),true);assert.ok(existsSync(new URL('..'+path,import.meta.url)),path)}});
