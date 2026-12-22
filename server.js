import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import ganache from 'ganache';
import solc from 'solc';
import {BrowserProvider, ContractFactory, isHexString} from 'ethers';

export async function deploy() {
  const input={
    language:'Solidity',
    sources:{'Registry.sol':{content:readFileSync('Registry.sol','utf8')}},
    settings:{evmVersion:'shanghai', outputSelection:{'*':{'*':['abi','evm.bytecode.object']}}}
  };
  const result=JSON.parse(solc.compile(JSON.stringify(input)));
  if (!result.contracts) throw Error(JSON.stringify(result.errors));
  const {abi,evm}=result.contracts['Registry.sol'].Registry;
  const chain=ganache.provider({logging:{quiet:true},wallet:{totalAccounts:2}});
  const provider=new BrowserProvider(chain,undefined,{cacheTimeout:-1});
  provider.pollingInterval=100;
  const lawyer=await provider.getSigner(0), judge=await provider.getSigner(1);
  const contract=await new ContractFactory(abi,evm.bytecode.object,lawyer).deploy(judge.address);
  await contract.waitForDeployment();
  return {lawyer,judge,contract,chain};
}

if(import.meta.main){
  const {contract,judge}=await deploy();
  createServer(async(req,res)=>{
    if(req.url==='/') return res.end(readFileSync('index.html'));
    res.setHeader('Content-Type','application/json');
    try {
      if(req.method!=='POST'||req.headers['content-type']!=='application/json') throw Error();
      let body='';
      for await(const chunk of req){body+=chunk;if(body.length>256) throw Error();}
      const {digest}=JSON.parse(body);
      if(!isHexString(digest,32)) throw Error();
      let tx;
      if(req.url==='/file') tx=await contract.file(digest);
      else if(req.url==='/review') tx=await contract.connect(judge).review(digest);
      else if(req.url!=='/verify') throw Error();
      const receipt=await tx?.wait();
      const state=['Unknown digest','Filed','Reviewed'][Number(await contract.records(digest))];
      res.end(JSON.stringify({state,transaction:receipt?.hash,block:receipt?.blockNumber}));
    } catch {
      res.writeHead(400);
      res.end(JSON.stringify({error:'Action rejected. Verify the current state before trying again.'}));
    }
  }).listen(3200,'127.0.0.1',()=>console.log('http://127.0.0.1:3200'));
}
