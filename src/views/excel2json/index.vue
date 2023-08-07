<template>
    <Modal v-model="visible" title="Excel2json" :confirmText="$t('confirmBtn')" @confirm="visible = false"
        @cancel="visible = false">
        <div class="d-flex flex-column align-items-center mt-10vh">
            <el-upload class="upload-demo" action="" :on-change="handleChange" :on-remove="handleRemove"
                :file-list="fileListUpload" ref="upload"
                accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                :auto-upload="false">
                <el-button size="small" type="primary"> 导入 </el-button>
            </el-upload>
        </div>
    </Modal>
</template>

<script>

export default {
    data() {
        return {
            // -----test
            fileListUpload: [],
            fileTemp: null,
            visible:false
        }
    },
    methods: {
        handleRemove(file, fileList) {
            this.fileTemp = null;
        },

        handleChange(file, fileList) {
            this.fileTemp = file.raw;
            if (this.fileTemp) {
                if (
                    this.fileTemp.type ==
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
                    this.fileTemp.type == "application/vnd.ms-excel"
                ) {
                    this.importfxx(this.fileTemp);
                } else {
                    this.$message({
                        type: "warning",
                        message: "附件格式错误，请删除后重新上传！",
                    });
                }
            } else {
                this.$message({
                    type: "warning",
                    message: "请上传附件！",
                });
            }
        },
        importfxx(obj) {
            let that = this;
            this.file = event.currentTarget.files[0];
            let f = this.file;

            let rABS = false; // 是否将文件读取为二进制字符串
            let reader = new FileReader();
            FileReader.prototype.readAsBinaryString = function (f) {
                let binary = "";
                let wb; // 读取完成的数据
                let outdata;

                reader.onload = function (e) {
                    let bytes = new Uint8Array(reader.result);
                    let length = bytes.byteLength;
                    for (var i = 0; i < length; i++) {
                        binary += String.fromCharCode(bytes[i]);
                    }
                    var XLSX = require('xlsx')
                    if (rABS) {
                        wb = XLSX.read(btoa(fixdata(binary)), {
                            //手动转化
                            type: "base64",
                        });
                    } else {
                        wb = XLSX.read(binary, {
                            type: "binary",
                        });
                    }
                    outdata = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {
                        header: "A",
                        range: 1
                    });
                    let zh_json = {}
                    let en_json = {}
                    outdata.forEach((item, index) => {
                        zh_json[String(item.A.trim())] = item.B?.trim()  // A列为key  B列为中文
                        en_json[String(item.A.trim())] = item.C?.trim()
                        console.log(item.B);  // A列为key  C列为英文
                    })


                    // 表格数据  -- 中文
                    let json_child = {}  // 假如json里面有嵌套json
                    for (const key in zh_json) {
                        if (key.includes('.')) { // 是否是嵌套json
                            json_child[key] = JSON.parse(JSON.stringify(zh_json[key]))
                            delete zh_json[key]
                        }
                    }
                    for (const key in json_child) {
                        let name = key.split('.')[0]  // templete
                        let name_key = key.split('.')[1] // reply
                        let find = false
                        if(zh_json[name]){
                            find = true
                                               
                            if(!zh_json[name][name_key]){
                                zh_json[name][name_key] = JSON.parse(JSON.stringify(json_child[key]))
                            }
                            delete json_child[key]

                        }
                        if(!find){
                            find = false
                            zh_json[name] = {}
                            zh_json[name][name_key] = JSON.parse(JSON.stringify(json_child[key]))
                        }
                        
                    }
                    console.log('中文====',JSON.stringify(zh_json));

                    // 英文 ------
                    let json_child2 = {}
                    for (const key in en_json) {
                        if (key.includes('.')) { // 是否是嵌套json
                            json_child2[key] = JSON.parse(JSON.stringify(en_json[key]))
                            delete en_json[key]
                        }
                    }
                    for (const key in json_child2) {
                        let name = key.split('.')[0]  // templete
                        let name_key = key.split('.')[1] // reply
                        let find = false
                        if(en_json[name]){
                            find = true
                                               
                            if(!en_json[name][name_key]){
                                en_json[name][name_key] = JSON.parse(JSON.stringify(json_child2[key]))
                            }
                            delete json_child2[key]

                        }
                        if(!find){
                            find = false
                            en_json[name] = {}
                            en_json[name][name_key] = JSON.parse(JSON.stringify(json_child2[key]))
                        }
                        
                    }

                    // console.log('英文======',JSON.stringify(en_json));
                };
                reader.readAsArrayBuffer(f);
            };
            if (rABS) {
                reader.readAsArrayBuffer(f);
            } else {
                reader.readAsBinaryString(f);
            }
        },
    }
}

</script>

<style lang="scss" scoped>
.mt-90 {
    margin-top: 90px;
}

.mt-10vh {
    margin-top: 10vh;
}
</style>
