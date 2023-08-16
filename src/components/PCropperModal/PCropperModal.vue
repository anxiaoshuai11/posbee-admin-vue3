<template>
    <Modal
        v-model="cropperVisible"
        title=""
        size="lg"
        :confirm-text="$t('confirmBtn')"
        @confirm="submitFun"
        @cancel="cropperVisible = false"
    >
        <b-overlay
            :show="showLoading"
            rounded="lg"
        >
            <div class="modalWrp">
                <vueCropper
                    ref="cropper"
                    :img="imgURL"
                    :outputSize="0.5"
                    outputType="jpeg"
                    :fixed="options.fixed"
                    :centerBox="options.centerBox"
                    autoCrop
                    :autoCropWidth="250"
                    :autoCropHeight="250"
                    :fixedNumber="options.fixedNumber"
                ></vueCropper>
            </div>
            <div class="my-32 d-flex justify-content-center">
                <b-button class="cancel-btn position-relative" variant="outline-primary">
                    <input
                        type="file"
                        class="file-input cursor-pointer"
                        accept="image/png, image/jpeg, image/gif, image/jpg,image/bmp"
                        @change="changeImageFun">
                    <span>{{$t('reselected')}}</span>
                </b-button>
                <b-button
                    class="cancel-btn ml-32"
                    variant="outline-primary"
                    @click="flipFun">
                    {{$t('filp')}}
                </b-button>
                <b-button
                    class="cancel-btn ml-32"
                    variant="outline-primary"
                    @click="$refs.cropper.rotateRight()">
                    {{$t('rotate')}}
                </b-button>
            </div>
        </b-overlay>
    </Modal>
</template>

<script>
    import {VueCropper} from 'vue-cropper'
    import {common_upload} from '../../api/modules/upload'

    export default {
        components: {
            VueCropper
        },
        props: {
            imgURL: {
                type: String,
                default: ''
            },
            //是否生成base64
            needBase64: {
                type: Boolean,
                default: false
            },
            options: {
                type: Object,
                default: () => {
                    return {
                        fixed: true,
                        fixedNumber: [1, 1],
                        //是否自动上传服务器
                        autoUpload: false
                    }
                }
            }
        },
        data() {
            return {
                cropperVisible: false,
                showLoading: false,
                base64Url: ''
            }
        },
        methods: {
            submitFun() {
                if (this.showLoading) {
                    return
                }
                this.showLoading = true
                if (this.needBase64) {
                    this.$refs.cropper.getCropData(base64Url => {
                        this.base64Url = base64Url
                        this.getFileFun()
                    })
                } else {
                    this.getFileFun()
                }
            },
            getFileFun() {
                this.$refs.cropper.getCropBlob(blob => {
                    let fileName = `${Date.now()}.jpeg`
                    this.blobToFile(blob, fileName).then(file => {
                        let obj = {
                            name: fileName,
                            file,
                            url: ''
                        }
                        if (this.needBase64) {
                            obj.base64Url = this.base64Url
                        }
                        //自动上传服务器
                        if (this.options.autoUpload) {
                            this.autoUploadFun(obj)
                        } else {
                            this.$emit('submit', obj)
                        }
                    })
                    // const formData = new FormData();
                    // formData.append('file', blob, fileName); //将文件添加至表单数据中
                    //上传的文件夹路径
                    // formData.append('folder', this.folder);
                })
            },
            autoUploadFun(obj) {
                common_upload(obj.file, this.folder).then(res => {
                    obj.url = res.Location
                    this.showLoading = false
                    this.cropperVisible = false

                    this.$emit('submit', obj)
                    this.$emit('update:imgURL', '')
                })
            },
            blobToFile(theBlob, fileName) {
                return new Promise((resolve, reject) => {
                    theBlob.lastModifiedDate = new Date();
                    theBlob.name = fileName;
                    resolve(theBlob)
                })
            },
            //从新选择图片
            changeImageFun(e) {
                this.$emit('update:imgURL', window.URL.createObjectURL(e.target.files[0]))
            },
            flipFun() {
                const img = new Image();
                img.src = this.imgURL
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d')

                    // 设置canvas的宽度和高度
                    canvas.width = img.width;
                    canvas.height = img.height;

                    // 翻转图片
                    ctx.translate(img.width, 0);
                    ctx.scale(-1, 1);

                    ctx.drawImage(img, 0, 0, img.width, img.height);
                    this.$emit('update:imgURL', canvas.toDataURL('image/jpeg'))
                };
            }
        }
    }

</script>

<style lang="scss" scoped>
    .modalWrp {
        width: 100%;
        height: 60vh;
    }

    .file-input {
        width: inherit;
        height: inherit;
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        opacity: 0;
    }
</style>
