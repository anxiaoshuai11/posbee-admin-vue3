import QRCode from 'qrcode';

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
 *       qrText 二维码文本（可选，如果提供则生成高清二维码）
 */
export async function downLoadImage({ fileName, type = 'png', qrText }) {
    // 创建一个隐藏的 canvas 用于生成高清二维码
    const canvas = document.createElement('canvas');
    canvas.style.display = 'none';
    document.body.appendChild(canvas);

    try {
        // 生成高分辨率二维码（1000x1000 保证高清）
        await QRCode.toCanvas(canvas, qrText, {
            width: 1000,
            margin: 0, // 去除白色边框
            color: {
                dark: '#000000',
                light: '#ffffff'
            }
        });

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
                // 清理临时元素
                document.body.removeChild(canvas);
            },
            `image/${type}`,
            1.0
        );
    } catch (error) {
        console.error('生成二维码失败:', error);
        // 清理临时元素
        document.body.removeChild(canvas);
    }
}
