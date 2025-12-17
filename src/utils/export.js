import QRCode from 'qrcodejs2';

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
 *@description: 下载二维码图片并设置尺寸
 *@param: id dom的id 或 qrText 二维码文本（如果提供 qrText，则生成高清二维码下载）
 *       fileName 文件名
 *       type 文件类型
 *       width 下载图片宽度
 *       height 下载图片高度
 *       qrText 二维码文本（可选，如果提供则生成高清二维码）
 */
export function downLoadImage({ fileName, type = 'png', qrText }) {
    // 创建一个隐藏的容器用于生成高清二维码
    const tempDiv = document.createElement('div');
    tempDiv.id = 'temp-qrcode-download';
    tempDiv.style.display = 'none';
    document.body.appendChild(tempDiv);

    // 生成高分辨率二维码（1000x1000 保证高清）
    new QRCode(tempDiv, {
        text: qrText,
        width: 1000,
        height: 1000,
        colorDark: '#000000',
        colorLight: '#ffffff'
    });

    // 等待二维码生成完成后下载
    setTimeout(() => {
        const canvas = tempDiv.querySelector('canvas');
        if (canvas) {
            // 直接使用高分辨率 canvas 下载，不进行缩放
            canvas.toBlob(
                (blob) => {
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.style.display = 'none';
                    a.href = url;
                    a.download = `${fileName}.${type}`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                },
                `image/${type}`,
                1.0
            );
        }
        // 清理临时元素
        document.body.removeChild(tempDiv);
    }, 100);
}
