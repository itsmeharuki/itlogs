import { readFileSync } from 'node:fs';
import {
    Contract,
    JsonRpcProvider,
    Wallet,
    FetchRequest,
    keccak256,
} from 'ethers';
import { artifactPath, setting } from './blockchain-config.js';

const request = new FetchRequest(
    setting('BLOCKCHAIN_RPC_URL', 'http://127.0.0.1:8545'),
);
request.timeout = 10000;
const provider = new JsonRpcProvider(request, undefined, { batchMaxCount: 1 });

try {
    const chainId = Number(await provider.send('eth_chainId', []));

    if (chainId !== Number(setting('BLOCKCHAIN_CHAIN_ID', '1337'))) {
        throw Error('Chain ID mismatch');
    }

    if (setting('BLOCKCHAIN_USE_REAL') !== 'true') {
        throw Error('BLOCKCHAIN_USE_REAL must be true');
    }

    const artifact = JSON.parse(readFileSync(artifactPath, 'utf8'));

    if (artifact.chainId !== chainId) {
        throw Error('Artifact chain ID mismatch');
    }

    const address = setting('BLOCKCHAIN_CONTRACT_ADDRESS') || artifact.address;

    if (address.toLowerCase() !== artifact.address.toLowerCase()) {
        throw Error('Environment and artifact addresses differ');
    }

    const signer = new Wallet(setting('BLOCKCHAIN_PRIVATE_KEY'));

    if (
        signer.address.toLowerCase() !==
        setting('BLOCKCHAIN_FROM_ADDRESS').toLowerCase()
    ) {
        throw Error('Signer and FROM_ADDRESS differ');
    }

    const code = await provider.getCode(address);

    if (code === '0x') {
        throw Error('No deployed contract at configured address');
    }

    if (
        artifact.runtimeCodeHash &&
        artifact.runtimeCodeHash !== keccak256(code)
    ) {
        throw Error('Runtime bytecode does not match deployment evidence');
    }

    const contract = new Contract(address, artifact.abi, provider);
    const batches = await contract.totalBatches();
    let writerPolicy =
        'legacy unrestricted contract; production migration required';

    try {
        const access = new Contract(
            address,
            ['function writers(address) view returns (bool)'],
            provider,
        );

        if (!(await access.writers(signer.address))) {
            throw Error('Configured signer is not authorized');
        }

        writerPolicy = 'configured signer authorized';
    } catch (error) {
        if (error.code !== 'CALL_EXCEPTION') {
            throw error;
        }

        if (setting('APP_ENV') === 'production') {
            throw Error(
                'Production requires the writer-restricted EggBatch contract',
            );
        }
    }

    console.log(
        JSON.stringify(
            {
                client: await provider.send('web3_clientVersion', []),
                chainId,
                block: await provider.getBlockNumber(),
                contract: address,
                signer: signer.address,
                totalBatches: batches.toString(),
                writerPolicy,
            },
            null,
            2,
        ),
    );
} catch (error) {
    console.error(
        `Blockchain check failed: ${error.shortMessage || error.message}`,
    );
    process.exitCode = 1;
} finally {
    provider.destroy();
}
