<template>
    <div class="image-upload-section">
        <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="btn-icon" @click="insertImage">
            {{ $t('uploadPic') }}
        </b-button>
        <div v-if="attachedImages.length > 0" class="attached-files">
            <div v-for="(image, index) in attachedImages" :key="index" class="file-item">
                <span class="file-name">{{ image.name }}</span>
                <span class="delete-link" @click="deleteImage(index)">{{ $t('delete') }}</span>
            </div>
        </div>
        <input ref="fileInput" type="file" accept="image/*" style="display: none" @change="handleFileSelect" />
    </div>
</template>
<script>
import { common_upload } from '@/api/modules/upload';
import { mapState } from 'vuex';
export default {
    name: 'ImageUpload',
    props: {
        value: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            attachedImages: []
        };
    },
    computed: {
        ...mapState('message', ['info'])
    },
    methods: {
        // 插入图片按钮点击事件
        insertImage() {
            this.$refs.fileInput.click();
        },
        // 删除图片
        deleteImage() {
            this.attachedImages = [];
            this.$emit('input', '');
        },
        // 处理文件选择
        async handleFileSelect(event, validate) {
            const file = event.target.files[0];
            if (file) {
                // 检查文件类型
                if (!file.type.startsWith('image/')) {
                    return;
                }

                // 检查文件大小（限制为600KB）
                if (file.size > 600 * 1024) {
                    this.$message.error(this.$t('picSizePlacholder'));
                    return;
                }
                const res = await common_upload(file);
                this.$store.commit('message/SET_MESSAGE_INFO', {
                    ...this.info,
                    images: res.Location
                });
                // 清空之前的图片，只保留一张图片
                this.attachedImages = [];

                // 添加新选择的图片
                this.attachedImages.push({
                    name: file.name,
                    file: file,
                    url: res.Location
                });
                this.$emit('input', res.Location);
                // 清空input值，允许重复选择同一文件
                event.target.value = '';
            }
        }
    }
};
</script>
<style scoped lang="scss">
.image-upload-section {
    display: flex;
    align-items: center;
    margin-bottom: 10px;

    .required-field {
        color: #f56c6c;
        margin-right: 4px;
        font-weight: bold;
    }

    .field-label {
        color: #333;
        margin-right: 15px;
        font-size: 14px;
    }

    .insert-image-btn {
        background-color: #f5f5f5;
        border: 1px solid #dcdfe6;
        border-radius: 4px;
        padding: 8px 15px;
        color: #606266;
        font-size: 14px;
        cursor: pointer;
        transition: all 0.3s;

        &:hover {
            background-color: #e6e6e6;
            border-color: #c0c4cc;
        }
    }

    .attached-files {
        margin-left: 15px;

        .file-item {
            display: flex;
            align-items: center;
            margin-bottom: 5px;

            .file-name {
                color: #333;
                margin-right: 10px;
                font-size: 14px;
            }

            .delete-link {
                color: #8b5cf6;
                cursor: pointer;
                font-size: 14px;
                text-decoration: underline;

                &:hover {
                    color: #7c3aed;
                }
            }
        }
    }
}
</style>
