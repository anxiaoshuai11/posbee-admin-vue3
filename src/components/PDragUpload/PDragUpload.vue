<template>
    <div>
        <el-upload
            drag
            :limit="limit"
            :file-list="fileList"
            action="#"
            :accept="options.acceptText"
            :before-upload="beforeUploadFun"
            :show-file-list="false"
            :multiple="multiple"
        >
            <div class="iconWrp" v-show="!fileList.length">
                <feather-icon size="40" icon="PlusIcon" style="color: #D9D9D9"/>
                <div class="el-upload__text mt-20" v-if="!$slots['upload-text']">
                    <span v-if="isImage" v-html="`${$t('importImg')}`"></span>
                    <span v-else v-html="$t('importFile')"></span>
                </div>
                <!--自定义上传输入框的文案-->
                <slot name="upload-text"></slot>
            </div>
            <div class="fileWrp">
                <div class="w-100 d-flex justify-content-center" v-for="(item, index) in fileList" :key="index">
                    {{item.name}}
                </div>
            </div>
        </el-upload>
    </div>
</template>

<script>
    import {common_upload} from '@/api/modules/upload'

    export default {
        props: {
            //上传的类型，比如：file,image,会显示不同的文案
            type: {
                type: String,
                default: 'file'
            },
            //限制文件个数(目前只支持上传单个文件)
            limit: {
                type: [String, Number],
                default: 1
            },
            //接受上传的文件类型（thumbnail-mode 模式下此参数无效）
            accept: {
                type: String,
                default: ''
            },
            //是否自动上传到服务器(默认手动调用commonUpload方法)
            autoUpload: {
                type: Boolean,
                default: false
            },
            //当前文件列表
            fileList: {
                type: Array,
                default: () => []
            },
            //是否需要生成本地的可访问的链接地址
            needLocalUrl: {
                type: Boolean,
                default: false
            },
            //指定文件夹路径(必填)
            folder: {
                type: String,
                default: 'common-files'
            },
            //是否支持多选
            multiple: {
                type: Boolean,
                default: false
            },
            // limit为1时 是否是允许替换
            replace:{
                type: Boolean,
                default: false
            }
        },
        data() {
            return {
                // fileList: [],
                //文件格式
                fileFormat: []
            }
        },
        computed: {
            isImage() {
                return this.type === 'image'
            },
            options() {
                const {type, accept} = this
                return {
                    acceptText: accept ? accept : (type === 'image' ? 'image/jpeg,image/jpg,image/png,image/gif,image/bmp' : '.xlsx,.xls'),
                    limitMB: this.isImage ? 5 : 20
                }
            }
        },
        watch: {
            'options.acceptText': {
                handler(newVal) {
                    this.fileFormat = newVal.split(',')?.map(item => {
                        return item.trim()
                    })
                },
                immediate: true
            },
        },
        methods: {
            beforeUploadFun(file) {
                let format = false
                if (this.isImage) {
                    format = this.fileFormat.some(item => item === file.type)
                } else {
                    const fileName = file.name.split('.')
                    //上传的文件格式
                    const suffix = `.${fileName[fileName.length - 1].toLowerCase()}`
                    format = this.fileFormat.some(item => item === suffix)
                }

                const limitMB = file.size / 1024 / 1024 < this.options.limitMB
                if (!format) {
                    // 上传文件格式不正确
                    this.$message.error(`${this.$t('fileFormatError')}`)
                    return false
                }

                if (!limitMB) {
                    if(this.isImage) {
                        // 上传图片大小不能超过 ${this.options.limitMB}MB!
                        this.$message.error(`${this.langReplace(this.$t('uploadImgLimit'), [this.options.limitMB])}`) 
                    }else{
                        // 上传文件大小不能超过 ${this.options.limitMB}MB!
                        this.$message.error(`${this.langReplace(this.$t('fileSizeLimit'), [this.options.limitMB])}`)
                    }
                    return false
                }

                let obj = {
                    name: file.name,
                    url: '',
                    file,
                    base64Url: ''
                }
                if (this.needLocalUrl) {
                    const reader = new FileReader();
                    reader.readAsDataURL(file)
                    reader.onloadend = () => {
                        obj.base64Url = reader.result
                        this.$emit('upload', obj)
                    }
                } else {
                    //拿到图片的信息
                    this.$emit('upload', obj)
                }

                if (this.limit === 1) {
                    this.$emit('update:fileList', [obj])
                } else if(this.limit === 2 && this.replace){
                    // 菜单导入limit:2 允许替换 覆盖掉前一个
                    this.$emit('update:fileList', [obj])
                }else{
                    //上传多个
                    this.$emit('update:fileList', [...this.fileList, obj])
                }
                console.log(obj, this.fileList, '==========before', this.replace)
                if (this.autoUpload) {
                    this.commonUpload()
                }
                return false
            },
            //上传服务器
            commonUpload(callback) {
                let proArr = []
                let list = []
                this.fileList.map(item => {
                    proArr.push(new Promise((resolve, reject) => {
                        // const formData = new FormData();
                        // formData.append('file', item.file, item.name) //将文件添加至表单数据中
                        //上传的文件夹路径
                        // formData.append('folder', this.folder)

                        common_upload(item.file, this.folder).then(res => {
                            item.url = res?.Location || ''

                            //如果url有值，则删除本地的base64地址
                            if (item.url && item.base64Url) {
                                delete item.base64Url
                            }
                            list.push(item)
                            resolve(res)
                        }).catch(err => {
                            reject(err)
                        })
                    }))
                })
                Promise.all(proArr).then(res => {
                    callback && callback(list)
                    this.$emit('update:fileList', list)

                    //上传成功（m每上传成功一次执行一次）
                    this.$emit('onSuccess', list)
                }).catch(err => {
                    callback && callback(err)
                })
            }
        }
    }

</script>

<style lang="scss" scoped>
    .iconWrp {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
    }

    .fileWrp {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
    }

    /* ::v-deep .el-upload-list{
       display: none;
     }*/
</style>
