/**
 *@author: Jarvan
 *@date: 2023-05-04 16:22:40
 *@description: 将base64转为file对象
 *@param:
 */
export function base64ToFile(base64Img, filename, fileType='image/jpeg') {
  let binaryData = atob(base64Img.split(',')[1]);
  let blob = new Blob([binaryData], { type: fileType });
  return new File([blob], filename, { type: fileType });
}
