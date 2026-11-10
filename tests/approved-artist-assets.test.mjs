import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';

// Original artist-uploaded files: Git blob SHA1 values from their actual
// imported binary assets. Update these only when the artist approves a
// replacement or color-variant asset in a reviewed PR.
const approved={
  "public/pedalkin/creatures/dear.png": "bbc6ad504351e46599719e7ce4c2fa3ecdeb21aa",
  "public/pedalkin/creatures/peary.png": "89513b69a8cfce8527048476af9e80440fb1e09f",
  "public/pedalkin/creatures/fernie.png": "fc068d1d27c6980b5b9ed10b36d16b0c84cec1dc",
  "public/pedalkin/creatures/hedgie.png": "68c860ddf80d9c4e3df75bfbc82b93c81e55ab44",
  "public/pedalkin/creatures/bob-moss.png": "cb8555c6809ffa324a0ae4c4f4127cb96c30af5f",
  "public/pedalkin/creatures/barkbud.png": "db0caa7f37dd1bf5f6ec226c123d82c75655a88c",
  "public/pedalkin/creatures/fernbro.png": "c26a32cf0b08a853e82156d823cf679c64d01d53",
  "public/pedalkin/creatures/lumiwing.png": "8474d4fd5044130c68e57c44d5c20a1ac5490e9e",
  "public/pedalkin/creatures/mooncap.png": "2da14cf916f9d73424d2b17470b53fc14bdaec5c",
  "public/pedalkin/creatures/mr-snake.png": "819e56a5cccf8335b73c022af3724813c29e80c7",
  "public/pedalkin/creatures/pipcone.png": "2a5a8ac09c94118b7a18be8e1da1b668d54c4b11",
  "public/pedalkin/creatures/sapsqueak.png": "e3801ab9303e5d9ce7dd587e0b73a7e9d9886198",
  "public/pedalkin/creatures/shrewbat.png": "da8df1056031e3a57d5ab82e47c79c07b630b6ef",
  "public/pedalkin/creatures/shroomble.png": "3caedbbb6b155da0e74ae59b857487e776acc585",
  "public/pedalkin/creatures/slowroll.png": "3ae89cbe3883139ee70964bfbfbc380dfcb7c8d6",
  "public/pedalkin/creatures/starfern.png": "a72e87ae7eeddbd7817f9cfb812ec8cf2ae5d03d",
  "public/pedalkin/eggs/common-2.png": "c836901a7600ebe0440c14bbc0d3c7f715ebf248",
  "public/pedalkin/eggs/common-3.png": "c81cbae51da54dc89d042dfa9c418875aed01b47",
  "public/pedalkin/eggs/common-4.png": "9a50ac2f5df6540068b6ff48f59db01bf9327322",
  "public/pedalkin/eggs/common.png": "7e80b14d82a4e0ed9b34e060ae1b212d4f423905",
  "public/pedalkin/eggs/mystic.png": "b7175f18bd92a33cd1d4c7b15705f28d4fd3b32d",
  "public/pedalkin/eggs/rare-2.png": "243f22f4435b5ec3108b3b2e5afbb8e3a64a4da5",
  "public/pedalkin/eggs/rare.png": "61443bf5262e4d06d73c1c65b348d6037078c2e2",
  "public/pedalkin/eggs/uncommon-2.png": "45d32cdcd769db305e126ab8ef88085eade9f3e1",
  "public/pedalkin/eggs/uncommon-3.png": "0ddc3471e97120ceea6d0edd05488489bae3c4cc",
  "public/pedalkin/eggs/uncommon.png": "5e47ca446e5469adff0374a0e586cd35dc727040"
};

test('original uploaded Pine Forest creature and egg art is byte-for-byte unchanged',async()=>{
 assert.equal(Object.keys(approved).length,26);
 for(const [path,blobSha] of Object.entries(approved)){
  const bytes=await readFile(new URL('../'+path,import.meta.url));
  assert.deepEqual([...bytes.subarray(0,8)],[137,80,78,71,13,10,26,10],path+' is a PNG');
  const sha=createHash('sha1').update(Buffer.from('blob '+bytes.length+'\\0'.replace('\\0','\0'))).update(bytes).digest('hex');
  assert.equal(sha,blobSha,path+' changed from uploaded artist image; approval and reviewed hash change required');
 }
});
