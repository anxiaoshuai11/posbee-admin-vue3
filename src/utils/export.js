/**
 *@author: Jarvan
 *@date: 2023-05-30 16:07:58
 *@description: 导出文件（接收一个流）
 *@param: response 流
 *       fileName 文件名
 */
export function exportFileFun(response, fileName, type = 'xlsx') {
    const defaultType = {
        xlsx: 'application/vnd.ms-excel;charset=utf-8',
        zip: 'application/zip'
    };
    let blob = new Blob([response], { type: defaultType[type] });
    let url = window.URL.createObjectURL(blob);
    let downloadElement = document.createElement('a');

    downloadElement.href = url;
    downloadElement.download = fileName.endsWith(`.${type}`) ? fileName : `${fileName}.${type}`;
    document.body.appendChild(downloadElement);
    //点击下载
    downloadElement.click();
    //下载完成移除元素
    document.body.removeChild(downloadElement);
    window.URL.revokeObjectURL(url);
}
/**
 *@description: 下载图片并设置尺寸
 *@param: id dom的id
 *       fileName 文件名
 *       type 文件类型
 *       width 下载图片宽度
 *       height 下载图片高度
 */
export function downLoadImage(id, fileName, type = 'png', width, height) {
    const qrcode = document.getElementById(id);
    const canvas = qrcode.querySelector('canvas');

    const targetWidth = width || canvas.width;
    const targetHeight = height || canvas.height;

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = targetWidth;
    tempCanvas.height = targetHeight;
    const ctx = tempCanvas.getContext('2d');

    ctx.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 0, targetWidth, targetHeight);

    tempCanvas.toBlob(
        (blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = `${fileName}.${type}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url); // 释放内存
        },
        `image/${type}`,
        1.0
    );
}
