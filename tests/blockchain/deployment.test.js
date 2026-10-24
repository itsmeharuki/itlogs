import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import { promisify } from 'node:util';
import { JsonRpcProvider } from 'ethers';
import {
    root,
    setting,
    artifactPath,
} from '../../scripts/blockchain-config.js';

const run = promisify(execFile);
test(
    'deployment verifies chain and signer, deploys once and preserves metadata on rerun',
    { timeout: 120000 },
    async () => {
        assert.notEqual(setting('APP_ENV'), 'production');
        const rpc = setting('BLOCKCHAIN_RPC_URL');
        assert.ok(['localhost', '127.0.0.1'].includes(new URL(rpc).hostname));
        const provider = new JsonRpcProvider(rpc);
        assert.equal(Number(await provider.send('eth_chainId', [])), 1337);
        provider.destroy();
        const original = readFileSync(artifactPath, 'utf8');
        const output = resolve(
            root,
            `cache/deploy-test-${Date.now()}/EggBatch.json`,
        );
        const env = {
            ...process.env,
            APP_ENV: 'local',
            BLOCKCHAIN_ENV_FILE: 'cache/nonexistent-test.env',
            BLOCKCHAIN_RPC_URL: rpc,
            BLOCKCHAIN_CHAIN_ID: '1337',
            BLOCKCHAIN_FROM_ADDRESS: setting('BLOCKCHAIN_FROM_ADDRESS'),
            BLOCKCHAIN_PRIVATE_KEY: setting('BLOCKCHAIN_PRIVATE_KEY'),
            BLOCKCHAIN_CONTRACT_ADDRESS: '',
            BLOCKCHAIN_ARTIFACT_PATH: output,
        };
        const deploy = (overrides) =>
            run(process.execPath, ['scripts/deploy_eggbatch.js'], {
                cwd: root,
                env: { ...env, ...overrides },
                timeout: 90000,
            });
        await assert.rejects(deploy({ BLOCKCHAIN_CHAIN_ID: '9999' }), (error) =>
            /Chain ID mismatch/.test(error.stderr),
        );
        await assert.rejects(
            deploy({
                BLOCKCHAIN_FROM_ADDRESS:
                    '0x0000000000000000000000000000000000000001',
            }),
            (error) => /does not match/.test(error.stderr),
        );
        await assert.rejects(deploy({ APP_ENV: 'production' }), (error) =>
            /public Besu development key/.test(error.stderr),
        );
        await deploy({});
        const deployed = readFileSync(output, 'utf8');
        const evidence = JSON.parse(deployed);
        assert.equal(evidence.chainId, 1337);
        assert.match(evidence.transactionHash, /^0x[0-9a-f]{64}$/);
        assert.match(evidence.runtimeCodeHash, /^0x[0-9a-f]{64}$/);
        const rerun = await deploy({});
        assert.match(rerun.stdout, /already deployed/);
        assert.equal(readFileSync(output, 'utf8'), deployed);
        assert.equal(readFileSync(artifactPath, 'utf8'), original);
    },
);
