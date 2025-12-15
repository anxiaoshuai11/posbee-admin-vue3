<template>
    <Modal v-model="cropperVisible" title="" :confirm-text="$t('confirmBtn')" @confirm="submitFun" @cancel="cropperVisible = false" size="lg" modal-class="copper-modal" id="copperModal">
        <b-overlay :show="showLoading" rounded="lg">
            <b-row>
                <b-col :lg="showMeal ? 8 : 12" md="12" sm="12">
                    <div class="modalWrp" :style="{ height: showMeal ? '46vh' : '60vh' }">
                        <vueCropper
                            ref="cropper"
                            :img="imgURL"
                            :outputSize="20"
                            outputType="png"
                            :fixed="options.fixed"
                            :centerBox="options.centerBox"
                            autoCrop
                            :autoCropWidth="autoCropWidth"
                            :autoCropHeight="autoCropHeight"
                            :fixedNumber="options.fixedNumber"
                            full
                            high
                            @realTime="realPreview"
                            @imgLoad="imgLoad"
                            :infoTrue="options.infoTrue"
                        ></vueCropper>
                    </div>
                </b-col>
                <b-col lg="4" md="12" sm="12" v-if="showMeal">
                    <div class="w-100 d-flex flex-column justify-content-center my-40">
                        <span class="mb-1 font-medium-2">{{ $t('detailImgView') }}</span>
                        <div :style="preViewStyle1">
                            <div :style="previews.div">
                                <img :src="previews.url" :style="previews.img" />
                            </div>
                        </div>
                    </div>
                    <div class="w-100 d-flex flex-column justify-content-center">
                        <span class="mb-1 font-medium-2">{{ $t('iconImgView') }}</span>
                        <img :src="copperImg" class="copperIcon" />
                    </div>
                </b-col>
            </b-row>
            <b-row>
                <b-col :lg="showMeal ? 8 : 12" md="12" sm="12">
                    <div class="my-32 d-flex justify-content-center">
                        <b-button class="cancel-btn position-relative" variant="outline-primary">
                            <input type="file" class="file-input cursor-pointer" accept="image/png, image/jpeg, image/gif, image/jpg,image/bmp" @change="changeImageFun" />
                            <span>{{ $t('reselected') }}</span>
                        </b-button>
                        <b-button class="cancel-btn ml-32" variant="outline-primary" @click="flipFun">
                            {{ $t('filp') }}
                        </b-button>
                        <b-button class="cancel-btn ml-32" variant="outline-primary" @click="$refs.cropper.rotateRight()">
                            {{ $t('rotate') }}
                        </b-button>
                    </div>
                </b-col>
            </b-row>
        </b-overlay>
    </Modal>
</template>

<script>
import { VueCropper } from 'vue-cropper';
import { common_upload } from '../../api/modules/upload';

export default {
    components: {
        VueCropper
    },
    props: {
        showMeal: {
            type: Boolean,
            default: false
        },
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
                };
            }
        }
    },
    data() {
        return {
            cropperVisible: false,
            showLoading: false,
            base64Url: '',
            previews: {},
            preViewStyle1: {},
            preViewStyle2: {},
            autoCropWidth: 250,
            autoCropHeight: 250,
            copperImg: ''
        };
    },
    methods: {
        submitFun() {
            if (this.showLoading) {
                return;
            }
            this.showLoading = true;
            if (this.needBase64) {
                this.$refs.cropper.getCropData((base64Url) => {
                    this.base64Url = base64Url;
                    this.getFileFun();
                });
            } else {
                this.getFileFun();
            }
        },
        getFileFun() {
            this.$refs.cropper.getCropBlob((blob) => {
                let fileName = `${Date.now()}.png`;
                this.blobToFile(blob, fileName).then((file) => {
                    let obj = {
                        name: fileName,
                        file,
                        url: ''
                    };
                    if (this.needBase64) {
                        obj.base64Url = this.base64Url;
                    }
                    //自动上传服务器
                    if (this.options.autoUpload) {
                        this.autoUploadFun(obj);
                    } else {
                        this.$emit('submit', obj);
                    }
                });
                // const formData = new FormData();
                // formData.append('file', blob, fileName); //将文件添加至表单数据中
                //上传的文件夹路径
                // formData.append('folder', this.folder);
            });
        },
        autoUploadFun(obj) {
            common_upload(obj.file, this.folder).then((res) => {
                obj.url = res.Location;
                this.showLoading = false;
                this.cropperVisible = false;

                this.$emit('submit', obj);
                this.$emit('update:imgURL', '');
            });
        },
        blobToFile(theBlob, fileName) {
            return new Promise((resolve, reject) => {
                theBlob.lastModifiedDate = new Date();
                theBlob.name = fileName;
                resolve(theBlob);
            });
        },
        //从新选择图片
        changeImageFun(e) {
            this.$emit('update:imgURL', window.URL.createObjectURL(e.target.files[0]));
        },
        flipFun() {
            const img = new Image();
            img.src = this.imgURL;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');

                // 设置canvas的宽度和高度
                canvas.width = img.width;
                canvas.height = img.height;

                // 翻转图片
                ctx.translate(img.width, 0);
                ctx.scale(-1, 1);

                ctx.drawImage(img, 0, 0, img.width, img.height);
                this.$emit('update:imgURL', canvas.toDataURL('image/png', 1.0));
            };
        },
        //实时预览
        realPreview(data) {
            this.previews = data;
            this.preViewStyle1 = {
                width: 230 + 'px',
                height: (230 * data.h) / data.w + 'px',
                overflow: 'hidden'
            };
            this.$refs.cropper.getCropData((img) => {
                this.copperImg = img;
                this.preViewStyle2 = {
                    width: img.h + 'px',
                    height: img.h + 'px',
                    overflow: 'hidden',
                    margin: '0',
                    zoom: 0.5
                };
            });
        },
        imgLoad() {
            if (this.showMeal) {
                let cdom = this.$refs.cropper;
                let w = cdom.trueWidth;
                let h = cdom.trueHeight;
                if (w > h) {
                    this.autoCropWidth = Math.round((h * 3) / 2);
                    this.autoCropHeight = h;
                } else if (w < h) {
                    this.autoCropWidth = w;
                    this.autoCropHeight = Math.round((w / 3) * 2);
                }
            } else {
                // 如果传入了 autoCropWidth 和 autoCropHeight，直接使用
                if (this.options.autoCropWidth && this.options.autoCropHeight) {
                    this.autoCropWidth = this.options.autoCropWidth;
                    this.autoCropHeight = this.options.autoCropHeight;
                } else if (this.options.fixedNumber && Array.isArray(this.options.fixedNumber) && this.options.fixedNumber.length === 2) {
                    // 如果没有传入具体尺寸，根据 fixedNumber 计算合适的裁剪框大小
                    const [widthRatio, heightRatio] = this.options.fixedNumber;
                    // 如果 fixedNumber 是 16:9，使用 1920x1080
                    if (widthRatio === 16 && heightRatio === 9) {
                        this.autoCropWidth = 1920;
                        this.autoCropHeight = 1080;
                    } else {
                        // 其他比例，根据固定比例计算，保持较大的尺寸
                        const baseSize = 1920;
                        this.autoCropWidth = baseSize;
                        this.autoCropHeight = Math.round((baseSize * heightRatio) / widthRatio);
                    }
                }
            }
        }
    }
};
</script>

<style lang="scss">
.copper-modal {
    .modal-lg {
        max-width: 1000px !important;
    }
}

.copperIcon {
    background-repeat: no-repeat;
    background-position: center center;
    width: 200px;
    zoom: 0.5;
    height: 100%;
    background-size: cover;
}

.modalWrp {
    width: 100%;
    // height: 60vh;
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
