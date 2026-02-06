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
                <div slot="tip" class="el-upload__tip mt-16">请上传 Excel 文件（格式：key、中文、英文、西班牙语）</div>
            </el-upload>
        </div>

        <!-- 重复 key 提示 -->
        <el-alert v-if="duplicateKeys.length > 0" class="mt-16" type="warning" :closable="false" show-icon>
            <template slot="title">
                <span>检测到重复的 key（共 {{ duplicateKeys.length }} 个），以下 key 在 Excel 中出现多次，仅保留最后一次的值：</span>
            </template>
            <div class="duplicate-list mt-12">
                <div v-for="(item, index) in duplicateKeys" :key="index" class="duplicate-item">
                    <strong>{{ item.key }}</strong>
                    <span class="ml-8">— 出现在第 {{ item.rows.join('、') }} 行</span>
                </div>
            </div>
        </el-alert>

        <b-row v-if="zhJsonStr || enJsonStr" class="mt-24">
            <b-col cols="8" md="4" class="mb-24">
                <div class="json-container">
                    <div class="d-flex justify-content-between align-items-center mb-16">
                        <h5 class="mb-0">中文 JSON</h5>
                        <b-button variant="outline-primary" size="sm" @click="copyJson('zh')">复制</b-button>
                    </div>
                    <pre class="json-display">{{ zhJsonStr }}</pre>
                </div>
            </b-col>
            <b-col cols="8" md="4" class="mb-24">
                <div class="json-container">
                    <div class="d-flex justify-content-between align-items-center mb-16">
                        <h5 class="mb-0">英文 JSON</h5>
                        <b-button variant="outline-primary" size="sm" @click="copyJson('en')">复制</b-button>
                    </div>
                    <pre class="json-display">{{ enJsonStr }}</pre>
                </div>
            </b-col>
            <b-col cols="8" md="4" class="mb-24">
                <div class="json-container">
                    <div class="d-flex justify-content-between align-items-center mb-16">
                        <h5 class="mb-0">西班牙语 JSON</h5>
                        <b-button variant="outline-primary" size="sm" @click="copyJson('es')">复制</b-button>
                    </div>
                    <pre class="json-display">{{ esJsonStr }}</pre>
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
            esJson: {},
            zhJsonStr: '',
            enJsonStr: '',
            esJsonStr: '',
            duplicateKeys: [] // 重复的 key：{ key, rows: [行号...] }
        };
    },
    methods: {
        handleRemove(file, fileList) {
            this.fileTemp = null;
            this.fileListUpload = fileList;
            this.zhJsonStr = '';
            this.enJsonStr = '';
            this.esJsonStr = '';
            this.duplicateKeys = [];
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

                    // 先收集所有 key 及出现行号，检测重复
                    const keyToRows = {}; // key -> [行号...]，Excel 行号从 1 起，第 1 行为表头
                    outdata.forEach((item, index) => {
                        if (item.A) {
                            const key = String(item.A).trim();
                            if (!keyToRows[key]) keyToRows[key] = [];
                            keyToRows[key].push(index + 2); // 表头占第 1 行，数据从第 2 行起
                        }
                    });
                    const duplicateKeysList = Object.keys(keyToRows)
                        .filter((k) => keyToRows[k].length > 1)
                        .map((key) => ({ key, rows: keyToRows[key] }));
                    that.duplicateKeys = duplicateKeysList;

                    let zh_json = {};
                    let en_json = {};
                    let es_json = {};
                    outdata.forEach((item) => {
                        if (item.A) {
                            zh_json[String(item.A).trim()] = item.B ? String(item.B).trim() : ''; // A列为key  B列为中文
                            en_json[String(item.A).trim()] = item.C ? String(item.C).trim() : ''; // A列为key  C列为英文
                            es_json[String(item.A).trim()] = item.D ? String(item.D).trim() : ''; // A列为key  D列为西班牙语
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
                    // 处理嵌套 JSON - 英文
                    let json_child3 = {};
                    for (const key in es_json) {
                        if (key.includes('.')) {
                            // 是否是嵌套json
                            json_child3[key] = JSON.parse(JSON.stringify(es_json[key]));
                            delete es_json[key];
                        }
                    }
                    for (const key in json_child3) {
                        let name = key.split('.')[0]; // templete
                        let name_key = key.split('.')[1]; // reply
                        let find = false;
                        if (es_json[name]) {
                            find = true;

                            if (!es_json[name][name_key]) {
                                es_json[name][name_key] = JSON.parse(JSON.stringify(json_child3[key]));
                            }
                            delete json_child3[key];
                        }
                        if (!find) {
                            find = false;
                            es_json[name] = {};
                            es_json[name][name_key] = JSON.parse(JSON.stringify(json_child3[key]));
                        }
                    }
                    // 保存到 data 中
                    that.zhJson = zh_json;
                    that.enJson = en_json;
                    that.esJson = es_json;
                    that.zhJsonStr = JSON.stringify(zh_json, null, 2);
                    that.enJsonStr = JSON.stringify(en_json, null, 2);
                    that.esJsonStr = JSON.stringify(es_json, null, 2);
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
            let jsonStr = '';
            if (type === 'zh') {
                jsonStr = this.zhJsonStr;
            } else if (type === 'en') {
                jsonStr = this.enJsonStr;
            } else if (type === 'es') {
                jsonStr = this.esJsonStr;
            }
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

.duplicate-list {
    font-size: 13px;
}
.duplicate-item {
    margin-bottom: 6px;
}
.duplicate-item:last-child {
    margin-bottom: 0;
}
.ml-8 {
    margin-left: 8px;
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
