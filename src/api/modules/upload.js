import request from '../index'

//图片上传/common/upload
export function common_upload(data) {
  return request({
    url: 'common/upload',
    method: 'post',
    data,
    // headers: {
    //   'Content-Type': 'multipart/form-data'
    // }
  })
}
