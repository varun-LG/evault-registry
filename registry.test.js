import test from 'node:test';
import assert from 'node:assert/strict';
import {sha256,toUtf8Bytes} from 'ethers';
import {deploy} from './server.js';

test('restricts filing and review and detects changed document bytes',async t=>{
  const {chain,contract,judge}=await deploy();
  t.after(()=>chain.disconnect());
  const digest=sha256(toUtf8Bytes('Exhibit A'));
  const other=sha256(toUtf8Bytes('Exhibit B'));
  const reviewer=contract.connect(judge);
  await assert.rejects(reviewer.file.staticCall(digest),/Lawyer only/);
  await assert.rejects(reviewer.review.staticCall(digest),/Not pending/);
  await (await contract.file(digest)).wait();
  assert.equal(await contract.records(digest),1n);
  await assert.rejects(contract.file.staticCall(digest),/Already filed/);
  await assert.rejects(contract.review.staticCall(digest),/Judge only/);
  await (await reviewer.review(digest)).wait();
  assert.equal(await contract.records(digest),2n);
  assert.equal(await contract.records(other),0n);
  await assert.rejects(reviewer.review.staticCall(digest),/Not pending/);
});
