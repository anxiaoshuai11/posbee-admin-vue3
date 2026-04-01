import request from '@/utils/request'
import CryptoJS from 'crypto-js'
import { getAwsSts } from '@/api/modules/common'

export function uploadImage(file) {
    getAwsSts().then((res) => {
        let accessKeyId = res.accessKeyId
        let secretAccessKey = res.secretAccessKey
        let region = 'us-east-2'
        let bucketName = 'www.posbee.com/avatar'

        const date = new Date().toISOString().substring(0, 10).replace(/-/g, '')
        const time = 'T000000Z'
        const service = 's3'
        const algorithm = 'AWS4-HMAC-SHA256'
        const method = 'PUT'
        const canonicalUri = typeof file === 'string' ? file : file.name
        const canonicalQueryString = ''
        const canonicalHeaders = `host:${bucketName}.s3.${region}.amazonaws.com\nx-amz-content-sha256:\n`
        const signedHeaders = 'host;x-amz-content-sha256'
        const credentialScope = `${date}/${region}/${service}/aws4_request`
        const canonicalRequestHash = CryptoJS.SHA256(`\n${method}\n${canonicalUri}\n${canonicalQueryString}\n${canonicalHeaders}\n${signedHeaders}\nUNSIGNED-PAYLOAD`).toString()
        const stringToSign = `${algorithm}\n${date}${time}\n${credentialScope}\n${canonicalRequestHash}`
        const signingKey = getSigningKey(secretAccessKey, date, region, service)
        const signature = CryptoJS.HmacSHA256(stringToSign, signingKey).toString()
        const authorizationHeader = `${algorithm} Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`

        const formData = new FormData()
        formData.append('file', file)

        fetch(`https://s3.${region}.amazonaws.com/${bucketName}`, {
            method: 'PUT',
            headers: {
                Authorization: authorizationHeader,
                'x-amz-content-sha256': 'UNSIGNED-PAYLOAD',
                'x-amz-date': `${date}${time}`,
                'Content-Type': 'application/octet-stream'
            },
            body: file
        })
            .then((res) => {
                console.log('uploadFile success:')
            })
            .catch((err) => {
                console.log('uploadFile fail:')
            })
    })
}

function getSigningKey(secret, dateStamp, regionName, serviceName) {
    const kDate = CryptoJS.HmacSHA256(dateStamp, 'AWS4' + secret)
    const kRegion = CryptoJS.HmacSHA256(regionName, kDate)
    const kService = CryptoJS.HmacSHA256(serviceName, kRegion)
    const kSigning = CryptoJS.HmacSHA256('aws4_request', kService)
    return kSigning.toString()
}

function getStringToSign(canonicalRequestHash, timestampMs, credentialScope) {
    return ['AWS4-HMAC-SHA256', timestampMs, credentialScope, canonicalRequestHash].join('\n')
}
