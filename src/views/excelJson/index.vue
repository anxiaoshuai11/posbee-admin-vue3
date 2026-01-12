<template>
    <div>
        <div class="d-flex flex-column align-items-center mt-20">
            <el-upload
                class="upload-demo"
                action=""
                :on-change="handleChange"
                :on-remove="handleRemove"
                :file-list="fileListUpload"
                ref="upload"
                accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                :auto-upload="false"
            >
                <el-button size="small" type="primary">导入 Excel</el-button>
                <div slot="tip" class="el-upload__tip mt-16">请上传 Excel 文件（格式：key、中文、英文）</div>
            </el-upload>
        </div>

        <b-row v-if="zhJsonStr || enJsonStr" class="mt-24">
            <b-col cols="12" md="6" class="mb-24">
                <div class="json-container">
                    <div class="d-flex justify-content-between align-items-center mb-16">
                        <h5 class="mb-0">中文 JSON</h5>
                        <b-button variant="outline-primary" size="sm" @click="copyJson('zh')">复制</b-button>
                    </div>
                    <pre class="json-display">{{ zhJsonStr }}</pre>
                </div>
            </b-col>
            <b-col cols="12" md="6" class="mb-24">
                <div class="json-container">
                    <div class="d-flex justify-content-between align-items-center mb-16">
                        <h5 class="mb-0">英文 JSON</h5>
                        <b-button variant="outline-primary" size="sm" @click="copyJson('en')">复制</b-button>
                    </div>
                    <pre class="json-display">{{ enJsonStr }}</pre>
                </div>
            </b-col>
        </b-row>
    </div>
</template>

<script>
import * as XLSX from 'xlsx/dist/xlsx.full.min.js';
import { BButton, BRow, BCol } from 'bootstrap-vue';

export default {
    components: {
        BButton,
        BRow,
        BCol
    },
    data() {
        return {
            fileListUpload: [],
            fileTemp: null,
            zhJson: {},
            enJson: {},
            zhJsonStr: '',
            enJsonStr: ''
        };
    },
    methods: {
        handleRemove(file, fileList) {
            this.fileTemp = null;
            this.fileListUpload = fileList;
            this.zhJsonStr = '';
            this.enJsonStr = '';
        },
        handleChange(file, fileList) {
            this.fileTemp = file.raw;
            this.fileListUpload = fileList;
            if (this.fileTemp) {
                if (this.fileTemp.type == 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || this.fileTemp.type == 'application/vnd.ms-excel') {
                    this.importfxx(this.fileTemp);
                } else {
                    this.$message({
                        type: 'warning',
                        message: '附件格式错误，请删除后重新上传！'
                    });
                }
            } else {
                this.$message({
                    type: 'warning',
                    message: '请上传附件！'
                });
            }
        },
        importfxx(file) {
            let that = this;
            let reader = new FileReader();

            reader.onload = function (e) {
                try {
                    let data = new Uint8Array(e.target.result);
                    let workbook = XLSX.read(data, { type: 'array' });
                    let firstSheetName = workbook.SheetNames[0];
                    let worksheet = workbook.Sheets[firstSheetName];

                    // 将工作表转换为 JSON，A列作为key，B列为中文，C列为英文
                    let outdata = XLSX.utils.sheet_to_json(worksheet, {
                        header: 'A',
                        range: 1 // 跳过第一行（表头）
                    });

                    let zh_json = {};
                    let en_json = {};
                    outdata.forEach((item) => {
                        if (item.A) {
                            zh_json[String(item.A).trim()] = item.B ? String(item.B).trim() : ''; // A列为key  B列为中文
                            en_json[String(item.A).trim()] = item.C ? String(item.C).trim() : ''; // A列为key  C列为英文
                        }
                    });

                    // 处理嵌套 JSON - 中文
                    let json_child = {};
                    for (const key in zh_json) {
                        if (key.includes('.')) {
                            // 是否是嵌套json
                            json_child[key] = JSON.parse(JSON.stringify(zh_json[key]));
                            delete zh_json[key];
                        }
                    }
                    for (const key in json_child) {
                        let name = key.split('.')[0]; // templete
                        let name_key = key.split('.')[1]; // reply
                        let find = false;
                        if (zh_json[name]) {
                            find = true;

                            if (!zh_json[name][name_key]) {
                                zh_json[name][name_key] = JSON.parse(JSON.stringify(json_child[key]));
                            }
                            delete json_child[key];
                        }
                        if (!find) {
                            find = false;
                            zh_json[name] = {};
                            zh_json[name][name_key] = JSON.parse(JSON.stringify(json_child[key]));
                        }
                    }

                    // 处理嵌套 JSON - 英文
                    let json_child2 = {};
                    for (const key in en_json) {
                        if (key.includes('.')) {
                            // 是否是嵌套json
                            json_child2[key] = JSON.parse(JSON.stringify(en_json[key]));
                            delete en_json[key];
                        }
                    }
                    for (const key in json_child2) {
                        let name = key.split('.')[0]; // templete
                        let name_key = key.split('.')[1]; // reply
                        let find = false;
                        if (en_json[name]) {
                            find = true;

                            if (!en_json[name][name_key]) {
                                en_json[name][name_key] = JSON.parse(JSON.stringify(json_child2[key]));
                            }
                            delete json_child2[key];
                        }
                        if (!find) {
                            find = false;
                            en_json[name] = {};
                            en_json[name][name_key] = JSON.parse(JSON.stringify(json_child2[key]));
                        }
                    }

                    // 保存到 data 中
                    that.zhJson = zh_json;
                    that.enJson = en_json;
                    that.zhJsonStr = JSON.stringify(zh_json, null, 2);
                    that.enJsonStr = JSON.stringify(en_json, null, 2);
                    that.$message.success('解析成功');
                } catch (error) {
                    that.$message.error('解析失败：' + error.message);
                }
            };

            reader.onerror = function () {
                that.$message.error('文件读取失败');
            };

            reader.readAsArrayBuffer(file);
        },
        copyJson(type) {
            const jsonStr = type === 'zh' ? this.zhJsonStr : this.enJsonStr;
            if (!jsonStr) {
                this.$message.error('没有可复制的内容');
                return;
            }
            // 使用 vue-clipboard2 的 $copyText 方法
            this.$copyText(jsonStr)
                .then(() => {
                    this.$message.success('已复制到剪贴板');
                })
                .catch(() => {
                    this.$message.error('复制失败');
                });
        }
    }
};
</script>

<style lang="scss" scoped>
.upload-demo {
    width: 100%;
}

.mt-20 {
    margin-top: 20px;
}

.mt-16 {
    margin-top: 16px;
}

.json-container {
    background-color: #f8f9fa;
    border: 1px solid #dee2e6;
    border-radius: 4px;
    padding: 16px;
    height: 100%;
}

.json-display {
    background-color: #fff;
    border: 1px solid #dee2e6;
    border-radius: 4px;
    padding: 12px;
    margin: 0;
    font-size: 12px;
    line-height: 1.5;
    max-height: 500px;
    overflow-y: auto;
    white-space: pre-wrap;
    word-wrap: break-word;
    font-family: 'Courier New', Courier, monospace;
}
</style>
