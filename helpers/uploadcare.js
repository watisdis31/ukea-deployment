const {UploadClient} = require('@uploadcare/upload-client');
const publicKey = process.env.publicKey;
const client = new UploadClient({
    publicKey: publicKey
})

module.exports = client;