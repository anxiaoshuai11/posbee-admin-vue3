<template>
    <div class="default-card p-lg-40 p-md-40 p-xs-40">
        <SubTitle title="多语言导入"></SubTitle>
        <div class="uploadWrap">
            <div class="uploadWrap--item">
                <el-upload :on-success="handlePreview" drag :limit="1" :file-list="fileList"
                    action="https://jsonplaceholder.typicode.com/posts/">
                   <div>
                    <i class="el-icon-plus uploader-icon mb-1"></i>
                    <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
                   </div>
                </el-upload>
            </div>
            <div class="color999 my-2">您可以先导出已存在的语言，然后修改上传。<span class="color695AFF">下载多语言</span></div>
            <b-button class="w-136 mt-2" variant="primary" @click="handleClick">上传并继续</b-button>
        </div>

    </div>
</template>
<script>
export default {
    data() {
        return {
            fileList: []
        };
    },
    mounted() {


    },
    methods: {
        handlePreview(res, file, fileList) {
            console.log(res, file, fileList);
            this.fileList = fileList
        },
        handleClick() {
            this.$bus.$emit('confirmModal', {
                visible: true,
                title: '重要提示',
                content: '上传后将会把已有的语言包替换为最新的内容，请再次确认',
                confirmCallback: () => {
                    this.$bus.$emit('confirmModal', { visible: false })
                }
            })

        }
    }
}

</script>
<style lang="scss" scoped>
.uploadWrap {
    height: 70vh;
    text-align: center;

    &--item {
        position: relative;
        margin: 0 auto;
        margin-top: 60px;

    }

    .uploader-icon {
        font-size: 28px;
        margin-top: 60px;
    }



}

// ::v-deep .el-upload-list{
//     width: 100%;
//     border: 1px solid #000;
//     position: absolute;
//     right: 50%;
//     top: 50%;
//     left: 50%;
//     transform: translate(-50%,-50%);
   
// }
</style>