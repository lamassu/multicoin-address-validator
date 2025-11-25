const BitcoinValidator = require('./bitcoin_validator');
const zecSegwitAddr = require('./crypto/zec_segwit_addr');

module.exports = {
    isValidAddress: function (address, currency, opts = {}) {
        return BitcoinValidator.isValidP2PKHandP2SHAddress(address, currency, opts) ||
               zecSegwitAddr.isValidSaplingAddress(address, currency, opts) ||
               zecSegwitAddr.isValidUnifiedAddress(address, currency, opts);
    }
};
