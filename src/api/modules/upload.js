import request from '../index'
import {getAwsSts, getDict} from '@/api/modules/common'
import AWS from 'aws-sdk'

//图片上传/common/upload
// export function common_upload(data) {
//   return request({
//     url: 'common/upload',
//     method: 'post',
//     data,
//   })
// }

/**
*@author: Jarvan
*@date: 2023-05-23 14:31:38
*@description: 文件、图片上传接口
*@param: file：文件，folder文件路径
*/
export function common_upload(file, folder='common-files') {
  return new Promise((resolve, reject) => {
    getAwsSts().then(res => {
      AWS.config.update({
        region: 'us-east-2',
        credentials: new AWS.Credentials(res.accessKeyId, res.secretAccessKey, res.sessionToken),
      })
      const s3 = new AWS.S3()
      const fileSuffix = file.name.substr(file.name.lastIndexOf('.') + 1)
      const key = `${new Date().getTime()}_${Math.random().toFixed(2)}.${fileSuffix}`

      const params = {
        Bucket: `www.posbee.com/${folder}`, // 存储桶名称
        Key: key, // 文件名，重名会覆盖
        Body: file,
      }
      s3.upload(params, (err, data) => {
        if (err) {
          reject(err)
        } else {
          resolve(data)
        }
      })
    })
  })
}
