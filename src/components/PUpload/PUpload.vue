<template>
    <div>
        <el-upload
                :limit="limit"
                action=""
                :file-list="fileList"
                list-type="picture-card"
                :accept="accept"
                :on-preview="handlePreviewFun"
                :on-remove="handleRemoveFun"
                :before-upload="beforeUploadFun"
                :disabled="disabled"
                :http-request="httpRequest"
                :class="fileList.length >= limit ? 'hide-upload' : ''"
        >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M 00,10 h 20" stroke="#999999" stroke-width="2" stroke-linecap="round"
                      stroke-linejoin="round"/>
                <path d="M 10,00 v 20" stroke="#999999" stroke-width="2" stroke-linecap="round"
                      stroke-linejoin="round"/>
            </svg>
        </el-upload>
        <PCropperModal
            ref="PCropperModal"
            :imgURL.sync="imgURL"
            :options="optionsModal"
            :showMeal="showMeal"
            @submit="cropperSubmit">
        </PCropperModal>
        <!--预览-->
        <Modal
            v-model="previewVisible"
            title=""
            size="lg"
            :confirm-text="$t('confirmBtn')"
            @cancel="previewVisible = false"
            @confirm="previewVisible = false"
        >
            <div class="w-100 d-flex justify-content-center my-40">
<<<<<<< HEAD
                <img :src="previewUrl" alt="" style="max-width: 100%;">
=======
                <img :src="previewUrl" alt="" style="max-width:100%">
>>>>>>> dev/2.1.1
            </div>
        </Modal>
    </div>
</template>

<script>
    import {common_upload} from '@/api/modules/upload'

    export default {
        props: {
            limit: {
                type: [String, Number],
                default: 1
            },
            //限制图片的大小
            limitMB: {
                type: [String, Number],
                default: 5
            },
            disabled: {
                type: Boolean,
                default: false
            },
            //是否需要裁剪
            cropper: {
                type: Boolean,
                default: false
            },
            //接受上传的文件类型（thumbnail-mode 模式下此参数无效）
            accept: {
                type: String,
                default: 'image/jpeg,image/jpg,image/png,image/gif,image/bmp'
            },
            //当前文件列表
            fileList: {
                type: Array,
                default: () => []
            },
            //指定文件夹路径
            folder: {
                type: String,
                default: 'common-files'
            },
            //是否自动上传服务器
            autoUpload: {
                type: Boolean,
                default: false
            },
            //裁剪组件的配置
            cropperOptions: {
                type: Object,
                default: () => {}
            },
            showMeal:{
                type: Boolean,
                default: false
            },
        },
        data() {
            //图片格式
            this.imgFormat = this.accept.split(',')
            return {
                imgURL: '',
                //预览
                previewVisible: false,
                previewUrl: ''
            }
        },
        computed: {
            optionsModal() {
                return {
                    autoUpload: true,
                    fixed: true,
                    centerBox: false,
                    ...this.cropperOptions,
                }
            }
        },
        methods: {
            httpRequest(val) {
                const {file} = val
                if (!this.autoUpload) {
                    if (this.$listeners['autoUpload']) {
                        this.$emit('autoUpload', val)
                    }
                    return
                }
                common_upload(file, this.folder).then(res => {
                    if (this.limit === 1) {
                        this.$emit('update:fileList', [{name: file.name, url: res.Location}])
                    } else {
                        this.$emit('update:fileList', [...this.fileList, {name: file.name, url: res.Location}])
                    }
                }).catch(err => {
                    this.$message.error('图片上传失败')
                })
            },
            handleRemoveFun(file, arr) {
                this.$emit('update:fileList', arr)
            },
            handlePreviewFun(file) {
                this.previewUrl = this.fileList.find(item => item.name === file.name)?.url
                this.previewVisible = true
            },
            beforeUploadFun(file) {
                const format = this.imgFormat.some(item => item === file.type)
                const limitMB = file.size / 1024 / 1024 < this.limitMB
                if (!format) {
                    this.$message.error(`${this.$t('imgFormatError')}`)
                    return false
                }
                if (!limitMB) {
                    this.$message.error(`${this.langReplace(this.$t('uploadImgLimit'), [this.limitMB])}`)
                    return false
                }
                if (this.cropper) {
                    this.imgURL = window.URL.createObjectURL(file)
                    this.$refs.PCropperModal.cropperVisible = true
                    return false
                }
                return true
            },
            cropperSubmit(val) {
                this.$emit('update:fileList', [...this.fileList, {name: val.name, url: val.url}])
                if (this.$listeners['autoUpload']) {
                    this.$emit('autoUpload', val)
                }
            }
        }
    }

</script>

<style lang="scss" scoped>
    ::v-deep .hide-upload .el-upload--picture-card {
        display: none !important;
    }
</style>
