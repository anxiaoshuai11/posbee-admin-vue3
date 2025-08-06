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
