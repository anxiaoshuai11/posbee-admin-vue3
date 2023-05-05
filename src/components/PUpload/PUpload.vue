<template>
  <div>
    <!--(response, file, fileList) => $emit('onSuccess',response, file, fileList)-->
    <el-upload
      :limit="limit"
      :action="action"
      :file-list="fileList"
      list-type="picture-card"
      :accept="accept"
      :on-preview="(file) => $emit('onPreview', file)"
      :on-remove="handleRemove"
      :on-success="onSuccessFun"
      :before-upload="beforeUploadFun"
      :disabled="disabledUpload"
      :http-request="httpRequestFun"
    >
      <i class="el-icon-plus"></i>
    </el-upload>
    <Modal
      v-model="visible"
      title=""
      no-close-on-backdrop
      size="lg"
      confirm-text="确认"
      @confirm="submitFun"
      @cancel="visible = false"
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
  </div>
</template>

<script>
  import { VueCropper }  from 'vue-cropper'
  import {base64ToFile} from '@/utils/file'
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
        // default: 'https://jsonplaceholder.typicode.com/posts/'
        default: ''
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
        default: []
      }
    },
    data() {
      //图片格式
      this.imgFormat = this.accept.split(',')
      return {
        imgURL: '',
        visible: false,
        showLoading: false,
      }
    },
    computed: {
      disabledUpload() {
        if(this.disabled) {
          return true
        }
        if(this.limit === 1 && this.fileList.length === 1) {
          return true
        }
        return false
      }
    },
    methods: {
      httpRequestFun(obj) {
        //开启裁剪功能时将使用手动上传图片到服务器
        // if(this.cropper) {
        //   return
        // }
      },
      imageUploadPreview() {

      },
      handleRemove(file, arr) {
        // this.$emit('update:fileList')
        this.$emit('onRemove', file, arr)
      },
      submitFun() {
        if(this.showLoading) {
          return
        }
        this.showLoading = true
        this.$refs.cropper.getCropData((data) => {
          let fileName = Date.now() +  '_' + String(parseInt(Math.random() * 100000))
          const fileObj = base64ToFile(data, `${fileName}.jpeg`, 'image/jpeg')

          const formData = new FormData();
          formData.append('file', fileObj); // 将文件添加至表单数据中
          formData.append('folder', 'product');
          common_upload(formData).then(res => {
            let obj = {
              name: fileObj.name,
              url: res
            }
            this.$emit('update:fileList', [...this.fileList, obj])
            this.showLoading = false
            this.visible = false
          })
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
          this.visible = true
          return false
        }
        return true
      },
      onSuccessFun(response, file, fileList) {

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
