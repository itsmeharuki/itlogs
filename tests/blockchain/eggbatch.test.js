// Integration tests deploy an isolated contract; never change the app artifact/address.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import {
    ContractFactory,
    JsonRpcProvider,
    Wallet,
    NonceManager,
    id,
} from 'ethers';
import { root, setting } from '../../scripts/blockchain-config.js';

test(
    'EggBatch lifecycle, authorization and writer rotation on local Besu',
    { timeout: 120000 },
    async () => {
        assert.notEqual(
            setting('APP_ENV'),
            'production',
            'Never run integration writes in production',
        );
        const rpc = setting('BLOCKCHAIN_RPC_URL', 'http://127.0.0.1:8545');
        assert.ok(['127.0.0.1', 'localhost'].includes(new URL(rpc).hostname));
        const provider = new JsonRpcProvider(rpc);

        try {
            assert.equal(Number(await provider.send('eth_chainId', [])), 1337);
            const wallet = new Wallet(
                setting('BLOCKCHAIN_PRIVATE_KEY'),
                provider,
            );
            const signer = new NonceManager(wallet);
            const artifact = JSON.parse(
                readFileSync(
                    resolve(
                        root,
                        'artifacts/contracts/EggBatch.sol/EggBatch.json',
                    ),
                ),
            );
            const contract = await new ContractFactory(
                artifact.abi,
                artifact.bytecode,
                signer,
            ).deploy({ gasPrice: 0n });
            await contract.waitForDeployment();
            const stranger = Wallet.createRandom().connect(provider);
            const outsider = contract.connect(stranger);
            const opts = { gasPrice: 0n };
            const batch = 'integration-test-only';
            const hash = id('mint');
            assert.equal(await contract.owner(), wallet.address);
            await assert.rejects(
                outsider.createBatch.staticCall(batch, hash, 12, 'MINTED'),
                /Unauthorized writer/,
            );
            await (
                await contract.createBatch(batch, hash, 12, 'MINTED', opts)
            ).wait();
            assert.equal(await contract.getBatchStateHash(batch), hash);
            assert.equal(await contract.totalBatches(), 1n);
            await assert.rejects(
                contract.createBatch.staticCall(batch, hash, 12, 'MINTED'),
                /already anchored/,
            );
            await assert.rejects(
                contract.transferBatch.staticCall(
                    'missing',
                    hash,
                    1,
                    'ACCEPTED',
                ),
                /Unknown batch/,
            );
            await assert.rejects(
                outsider.transferBatch.staticCall(batch, hash, 1, 'ACCEPTED'),
                /Unauthorized writer/,
            );
            await assert.rejects(
                outsider.recallBatch.staticCall(batch, hash, 'RECALLED'),
                /Unauthorized writer/,
            );
            await (
                await contract.transferBatch(
                    batch,
                    id('transfer'),
                    6,
                    'ACCEPTED',
                    opts,
                )
            ).wait();
            assert.equal((await contract.getBatchRecord(batch)).quantity, 6n);
            await (
                await contract.recallBatch(
                    batch,
                    id('recall'),
                    'RECALLED',
                    opts,
                )
            ).wait();
            assert.equal(await contract.getBatchStateHash(batch), id('recall'));
            await assert.rejects(
                outsider.setWriter.staticCall(stranger.address, true),
                /Only owner/,
            );
            await (
                await contract.setWriter(stranger.address, true, opts)
            ).wait();
            assert.equal(await contract.writers(stranger.address), true);
            await (
                await contract.setWriter(stranger.address, false, opts)
            ).wait();
            await assert.rejects(
                outsider.recallBatch.staticCall(batch, hash, 'RECALLED'),
                /Unauthorized writer/,
            );
            await assert.rejects(
                outsider.transferOwnership.staticCall(stranger.address),
                /Only owner/,
            );
            console.log(
                `Isolated test contract: ${await contract.getAddress()}`,
            );
            console.log(
                'Application deployment and its anchors were preserved.',
            );
        } finally {
            provider.destroy();
        }
    },
);
