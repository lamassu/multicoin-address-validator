const { bech32, bech32m } = require('bech32');
const f4jumble = require('./f4jumble');

var DEFAULT_NETWORK_TYPE = 'prod';

function isValidSaplingAddress(address, currency, opts = {}) {
    const { networkType = DEFAULT_NETWORK_TYPE } = opts;

    if (!currency.bech32Hrp || currency.bech32Hrp.length === 0) {
        return false;
    }

    let correctBech32Hrps;
    if (networkType === 'prod' || networkType === 'testnet') {
        correctBech32Hrps = currency.bech32Hrp[networkType];
    } else if(currency.bech32Hrp) {
        correctBech32Hrps = currency.bech32Hrp.prod.concat(currency.bech32Hrp.testnet)
    } else {
        return false;
    }

    for (let chrp of correctBech32Hrps) {
        try {
            const decoded = bech32.decode(address);
            if (!decoded || decoded.prefix !== chrp) continue;
            const data = bech32.fromWords(decoded.words);

            if (data && data.length === 43) {
                return true;
            }
        } catch (e) {}
    }

    return false;
}

function isValidUnifiedAddress(address, currency, opts = {}) {
    const { networkType = DEFAULT_NETWORK_TYPE } = opts;

    if (!currency.bech32Hrp || currency.bech32Hrp.length === 0) {
        return false;
    }

    let correctBech32Hrps;
    if (networkType === 'prod' || networkType === 'testnet') {
        correctBech32Hrps = currency.bech32Hrp[networkType];
    } else if(currency.bech32Hrp) {
        correctBech32Hrps = currency.bech32Hrp.prod.concat(currency.bech32Hrp.testnet)
    } else {
        return false;
    }

    for (let chrp of correctBech32Hrps) {
        try {
            const decoded = bech32m.decode(address, 512);

            if (decoded && decoded.prefix === chrp) {
                const data = bech32.fromWords(decoded.words);
                if (!data) continue

                const unjumbled = f4jumble.f4Unjumble(data);

                const humanReadableBuffer = Buffer.from(chrp).toString('hex');
                const lastBytes = Buffer.from(unjumbled).toString('hex').slice(-32);

                const paddingMask = '00000000000000000000000000000000';
                const paddedHrp = (humanReadableBuffer + paddingMask).substring(0, paddingMask.length);

                if (lastBytes === paddedHrp) {
                    return true;
                }
            }
        } catch (e) {}
    }

    return false;
}

module.exports = {
    isValidSaplingAddress: isValidSaplingAddress,
    isValidUnifiedAddress: isValidUnifiedAddress
};
