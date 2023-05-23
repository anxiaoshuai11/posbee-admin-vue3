<template>
  <div>
    <el-upload
      :limit="limit"
      :action="action"
      :file-list="fileList"
      list-type="picture-card"
      :accept="accept"
      :on-preview="handlePreviewFun"
      :on-remove="handleRemoveFun"
      :before-upload="beforeUploadFun"
      :disabled="disabled"
    >
      <i class="el-icon-plus"></i>
    </el-upload>
    <Modal
      v-model="cropperVisible"
      title=""
      size="lg"
      confirm-text="确认"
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
            fixed
            autoCrop
            :autoCropWidth="250"
            :autoCropHeight="250"
            :fixedNumber="[1, 1]"
          ></vueCropper>
        </div>
        <div class="my-32 d-flex justify-content-center">
          <b-button class="cancel-btn position-relative" variant="outline-primary">
            <input
              type="file"
              class="file-input cursor-pointer"
              accept="image/png, image/jpeg, image/gif, image/jpg,image/bmp"
              @change="changeImageFun">
            <span>重新选择</span>
          </b-button>
          <b-button
            class="cancel-btn ml-32"
            variant="outline-primary"
            @click="flipFun">
            翻转
          </b-button>
          <b-button
            class="cancel-btn ml-32"
            variant="outline-primary"
            @click="$refs.cropper.rotateRight()">
            旋转
          </b-button>
        </div>
      </b-overlay>
    </Modal>
    <!--预览-->
    <Modal
      v-model="previewVisible"
      title=""
      size="lg"
      confirm-text="确认"
      @cancel="previewVisible = false"
      @confirm="previewVisible = false"
    >
      <div class="w-100 d-flex justify-content-center my-40">
        <img :src="previewUrl" alt="">
      </div>
    </Modal>
  </div>
</template>

<script>
  import { VueCropper }  from 'vue-cropper'
  import {common_upload} from '../../api/modules/upload'

  export default {
    components: {
      VueCropper
    },
    props: {
      limit: {
        type: [String, Number],
        default: 1000
      },
      action: {
        type: String,
        default: '#'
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
        default: 'product'
      }
    },
    data() {
      //图片格式
      this.imgFormat = this.accept.split(',')
      return {
        imgURL: '',
        cropperVisible: false,
        showLoading: false,
        //预览
        previewVisible: false,
        previewUrl: ''
      }
    },
    methods: {
      handleRemoveFun(file, arr) {
        this.$emit('update:fileList', arr)
      },
      handlePreviewFun(file) {
        this.previewUrl = this.fileList.find(item => item.name === file.name)?.url
        this.previewVisible = true
      },
      submitFun() {
        if(this.showLoading) {
          return
        }
        this.showLoading = true
        this.$refs.cropper.getCropBlob(blob => {
          let fileName = `${Date.now()}.jpeg`

          this.blobToFile(blob, fileName).then(file => {
            common_upload(file, this.folder).then(res => {
              console.log('====获取到图片链接了', res)
              this.$emit('update:fileList', [...this.fileList, { name:fileName, url: res.Location}])
              this.showLoading = false
              this.cropperVisible = false
              this.imgURL = ''
            })
          })
          // const formData = new FormData();
          // formData.append('file', blob, fileName); //将文件添加至表单数据中
          //上传的文件夹路径
          // formData.append('folder', this.folder);
        })
      },
      blobToFile(theBlob, fileName) {
        return new Promise((resolve, reject) => {
          theBlob.lastModifiedDate = new Date();
          theBlob.name = fileName;
          resolve(theBlob)
        })
      },
      beforeUploadFun(file) {
        const format = this.imgFormat.some(item => item === file.type)
        const limitMB = file.size / 1024 / 1024 < 5
        if(!format) {
          this.$message.error('上传图片格式不正确')
          return false
        }
        if (!limitMB) {
          this.$message.error('上传图片大小不能超过 5MB!')
          return false
        }
        if(this.cropper){
          this.imgURL = window.URL.createObjectURL(file)
          this.cropperVisible = true
          return false
        }
        return true
      },
      //从新选择图片
      changeImageFun(e) {
        this.imgURL = window.URL.createObjectURL(e.target.files[0])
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
          this.imgURL = canvas.toDataURL('image/jpeg')
        };
      }
    }
  }

</script>

<style lang="scss" scoped>
  .modalWrp{
    width: 100%;
    height: 60vh;
  }
  .file-input{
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
