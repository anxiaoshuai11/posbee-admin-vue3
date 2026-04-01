<template>
    <div class="cropper">
        <NavBar :title="$t('cropPhoto')" isDark>
            <template slot="right">
                <u-button class="saveBtn" @click="crop">{{ $t('save') }}</u-button>
            </template>
        </NavBar>
        <div class="modalWrp">
            <vue-cropper
                ref="cropper"
                :img="img"
                :outputSize="outputSize"
                outputType="jpeg"
                :fixed="cropperOptions.fixed"
                :centerBox="cropperOptions.centerBox"
                autoCrop
                :autoCropWidth="cropperOptions.autoCropWidth"
                :autoCropHeight="cropperOptions.autoCropHeight"
                :fixedNumber="cropperOptions.fixedNumber"
                :full="cropperOptions.full"
                :high="cropperOptions.high"
                :scalable="true"
                :zoomable="true"
                @imgLoad="imgLoad"
                :infoTrue="cropperOptions.infoTrue"
            ></vue-cropper>
        </div>
    </div>
</template>

<script>
import { userHeadimgUpdate } from '@/api/modules/mine.js';
import { commonUpload } from '@/api/modules/common.js';
import { showLoadingToast, closeToast } from 'vant';
import { VueCropper } from 'vue-cropper';
import { useMainStore } from '@/store'
export default {
    components: {
        VueCropper
    },
    data() {
        return {
            img: '',
            // screenHeight: 0,
            outputSize: 0.1, //裁剪生成图片的质量(可选0.1 - 1)
            cropperOptions: {
                autoCropWidth: 250,
                autoCropHeight: 250,
                fixed: true,
                fixedNumber: [1, 1],
                //是否自动上传服务器
                autoUpload: true,
                centerBox: true,
                infoTrue: true,
                full: true,
                high: true
            }
        };
    },
    computed: {
        userInfo() { return useMainStore().userInfo },
        merchantInfo() { return useMainStore().merchantInfo }
    },
    mounted() {
        const options = this.$route.query;
        // 获取图片
        this.img = options.query.img;
    },
    methods: {
        setUserInfo(...args) { return useMainStore().setUserInfo(...args) },
        crop() {
            this.$refs.cropper.getCropBlob((blob) => {
                const form = new FormData();
                this.blobToFile(blob).then(async (file) => {
                    let url = URL.createObjectURL(blob);
                    // 添加file文件
                    form.append('file', blob);
                    // 图片路径
                    form.append('folder', 'product');
                    //自动上传服务器
                    await this.uploadImage(form, url);
                });
            });
        },
        // 上传头像
        async uploadImage(headImg, filePath) {
            showLoadingToast({ message: this.$t('uploading'), forbidClick: true, duration: 0 });
            try {
                // 处理上传图片参数
                const formData = {
                    file: headImg.get('file'),
                    folder: headImg.get('folder')
                };
                // 发送上传图片请求
                const upload = await commonUpload(filePath, formData);
                if (upload.code == 200) {
                    // 调用更新图片接口
                    this.updateHedrImg(upload.data);
                }
            } catch (e) {
                //TODO handle the exception
                console.log('error');
            } finally {
                closeToast();
            }
        },
        // 更新头像
        async updateHedrImg(headImg) {
            try {
                // 处理更新头像请求参数
                const userId = this.userInfo.id;
                const merchantId = this.merchantInfo.merchantId;
                const res = await userHeadimgUpdate({ merchantId, headImg, userId });
                if (res.code == 200) {
                    // 及时更新本地头像
                    const newUserInfo = { ...this.userInfo };
                    newUserInfo.headImg = headImg;
                    this.setUserInfo(newUserInfo);
                    // 成功提示
                    uni.showToast({
                        title: this.$t('updateSuccess')
                    });
                    setTimeout(() => {  
                        // this.historyBack();
                        this.$router.back();
                    }, 2000);
                }
            } catch (e) {
                //TODO handle the exception
                throw new Error('更新头像失败', e);
            }
        },
        // autoUploadFun(obj) {
        // 	common_upload(obj.file, this.folder).then(async (res) => {
        // 		obj.url = res.Location;
        // 		this.showLoading = false;
        // 		this.cropperVisible = false;

        // 		await this.uploadImage([obj]);
        // 		this.$emit('update:imgURL', '');
        // 	});
        // },
        blobToFile(theBlob, fileName) {
            return new Promise((resolve, reject) => {
                theBlob.lastModifiedDate = new Date();
                theBlob.name = fileName;
                resolve(theBlob);
            });
        },
        imgLoad() {
            let cdom = this.$refs.cropper;
            let w = cdom.trueWidth;
            let h = cdom.trueHeight;
            if (w > h) {
                this.autoCropWidth = h;
                this.autoCropHeight = h;
            } else if (w < h) {
                this.autoCropWidth = w;
                this.autoCropHeight = w;
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.cropper {
    height: 100%;
    width: 100%;
    background: #ddd;
    .modalWrp {
        width: 100%;
        height: calc(100vh - 57.5px);
    }
}

:deep(iframe) {
    border: none;
}

.saveBtn {
    width: fit-content;
    height: 26px;
    font-weight: 400;
    font-size: 13px;
    line-height: 18px;
    color: #ffffff;
    background-color: #ff3a3a;
    border: none;
    border-radius: 14px;
    margin-right: 16px;
}
</style>
