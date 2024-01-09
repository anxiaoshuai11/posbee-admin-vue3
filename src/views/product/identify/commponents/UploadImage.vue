<template>
    <div class="upload-region">
        <el-upload
            action="#"
            list-type="picture-card"
            :multiple="true"
            :file-list="imgUrlList"
            :before-upload="beforeUpload"
            :http-request="HttpRequestFun"
        >
            <i slot="default" class="el-icon-plus"></i>
            <div slot="file" slot-scope="{ file }">
                <img
                    :class="currentImgUrl === file.url && 'active'"
                    class="el-upload-list__item-thumbnail"
                    :src="file.url"
                    alt=""
                />
                <span class="el-upload-list__item-actions">
                    <span
                        class="el-upload-list__item-delete"
                        @click="viewImg(file)"
                    >
                        <i class="el-icon-view"></i>
                    </span>
                    <span
                        v-if="file.id"
                        class="el-upload-list__item-delete"
                        @click="removeImg(file)"
                    >
                        <i class="el-icon-delete"></i>
                    </span>
                </span>
            </div>
        </el-upload>
    </div>
</template>

<script>

import { mapState } from 'vuex'
import { uploadMenuImage } from '@/api/modules/merchant'
import { common_upload } from '@/api/modules/upload'

export default {
    props: {
        imgUrlList: Array,
        currentImgUrl: String,
        viewImg: Function,
        removeImg: Function,
    },
    computed: {
        ...mapState("user", ["userInfo"]),
    },
    methods: {
        beforeUpload(file) {
            this.$emit('addImageList',{
                name: file.name,
                url: URL.createObjectURL(file),
                id: null
            })
            return true;
        },
        HttpRequestFun(val) {
            const {file} = val
            common_upload(file, 'menu-Image').then(res => {
                const data = {
                    merchantId: this.userInfo.merchantId,
                    image: res.Location
                }
                uploadMenuImage(data).then(res=>{
                    this.$emit('setImageId',res.id)
                    console.log(res)
                }).catch(error=>{
                    console.log(error)
                })
            }).catch(err => {
                this.$message.error('图片上传失败')
            })
        }
    }
};
</script>

<style lang="scss" scoped>
.upload-region {
    width: 100%;
    height: 130px;
    white-space: nowrap;
    overflow-x: auto;

    ::v-deep .el-upload--picture-card {
        width: 100px;
        height: 100px;
    }

    ::v-deep .el-upload {
        width: 100px;
        height: 100px;
        line-height: 100px;
    }

    ::v-deep .el-upload-list--picture-card .el-upload-list__item-thumbnail {
        width: 98px;
        height: 98px;
        line-height: 98px;
    }

    ::v-deep .el-upload-list--picture-card .el-upload-list__item {
        width: 100px;
        height: 100px;
    }

    .active {
        border-top: 4px solid #7367f0;
    }
}
</style>
