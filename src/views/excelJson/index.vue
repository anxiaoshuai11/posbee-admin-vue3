<template>
    <div>
        <b-form-textarea :rows="10" v-model="textInput" placeholder="请Control A 选中Excel中所有的文本内容（包括表头格式：key	中文	英文）" class="mt-20"></b-form-textarea>
        <b-button variant="primary" :disabled="!textInput" @click="parseText" class="w-full my-24">解析并输出 JSON</b-button>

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
import { BFormTextarea, BButton, BRow, BCol } from 'bootstrap-vue';

export default {
    components: {
        BFormTextarea,
        BButton,
        BRow,
        BCol
    },
    data() {
        return {
            visible: false,
            textInput: '',
            zhJson: {},
            enJson: {},
            zhJsonStr: '',
            enJsonStr: ''
        };
    },
    methods: {
        parseText() {
            if (!this.textInput || !this.textInput.trim()) {
                return;
            }

            // 按行分割文本
            const lines = this.textInput.trim().split(/\r?\n/);

            // 跳过表头（第一行）
            const dataLines = lines.slice(1);

            let zh_json = {};
            let en_json = {};

            // 解析每一行数据
            dataLines.forEach((line) => {
                if (!line.trim()) return; // 跳过空行

                // 按制表符分割，如果没有制表符则按多个空格分割
                const columns = line.split(/\t+/).map((col) => col.trim());

                if (columns.length >= 3) {
                    const key = columns[0];
                    const zh = columns[1] || '';
                    const en = columns[2] || '';

                    if (key) {
                        zh_json[key] = zh;
                        en_json[key] = en;
                    }
                }
            });

            // 处理嵌套 JSON - 中文
            let json_child = {};
            for (const key in zh_json) {
                if (key.includes('.')) {
                    json_child[key] = JSON.parse(JSON.stringify(zh_json[key]));
                    delete zh_json[key];
                }
            }
            for (const key in json_child) {
                let name = key.split('.')[0];
                let name_key = key.split('.')[1];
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
                    json_child2[key] = JSON.parse(JSON.stringify(en_json[key]));
                    delete en_json[key];
                }
            }
            for (const key in json_child2) {
                let name = key.split('.')[0];
                let name_key = key.split('.')[1];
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
            this.zhJson = zh_json;
            this.enJson = en_json;
            this.zhJsonStr = JSON.stringify(zh_json, null, 2);
            this.enJsonStr = JSON.stringify(en_json, null, 2);
            this.$message.success('解析成功');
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
